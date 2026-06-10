package com.dailypm.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.*;

@Service
public class LicenseExamScoreService {

    private final JdbcTemplate jdbcTemplate;

    @Value("${app.upload.images.dir:./images}")
    private String uploadDir;

    @Value("${app.ocr.tesseract.exe:tesseract}")
    private String tesseractExe;

    @Value("${app.ocr.tessdata.dir:}")
    private String tessdataDir;

    public LicenseExamScoreService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PostConstruct
    public void init() {
        jdbcTemplate.execute(
            "CREATE TABLE IF NOT EXISTS license_exam_score (" +
            "  id BIGINT AUTO_INCREMENT PRIMARY KEY," +
            "  exam_name VARCHAR(200) COMMENT '考试名称'," +
            "  examinee_name VARCHAR(100) NOT NULL COMMENT '答题人姓名'," +
            "  score INT COMMENT '得分'," +
            "  total_score INT COMMENT '总分'," +
            "  correct_count INT COMMENT '答对题目数'," +
            "  total_count INT COMMENT '总题目数'," +
            "  image_path VARCHAR(500) COMMENT '图片存储路径'," +
            "  exam_date DATE COMMENT '考试日期'," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='上岗证考试成绩'"
        );
        try {
            Files.createDirectories(Paths.get(uploadDir));
        } catch (IOException ignored) {}
    }

    public String getUploadDir() {
        return uploadDir;
    }

    /**
     * Save uploaded image to: images/YYYY-MM/tmp_{timestamp}.ext
     * Returns relative path like "2026-06/tmp_1234567890.jpg"
     */
    public String saveImageTemp(MultipartFile file) throws IOException {
        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        Path monthDir = Paths.get(uploadDir, yearMonth);
        Files.createDirectories(monthDir);

        String ext = getFileExtension(file.getOriginalFilename());
        String filename = "tmp_" + System.currentTimeMillis() + ext;
        Path filePath = monthDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        return yearMonth + "/" + filename;
    }

    /**
     * Rename temp image to {examineeName}_{YYYYMMDD}.ext after examinee name is known.
     * Returns new relative path.
     */
    public String renameImage(String tempPath, String examineeName) {
        try {
            if (tempPath == null || tempPath.isBlank()) return tempPath;
            Path src = Paths.get(uploadDir, tempPath);
            if (!Files.exists(src)) return tempPath;

            int slash = tempPath.indexOf('/');
            String yearMonth = slash >= 0 ? tempPath.substring(0, slash) : "";
            String ext = getFileExtension(src.getFileName().toString());
            String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            String base = sanitizeFilename(examineeName) + "_" + today;
            String newFilename = base + ext;

            Path destDir = Paths.get(uploadDir, yearMonth);
            Path dest = destDir.resolve(newFilename);
            int counter = 1;
            while (Files.exists(dest)) {
                newFilename = base + "_" + counter + ext;
                dest = destDir.resolve(newFilename);
                counter++;
            }
            Files.move(src, dest, StandardCopyOption.REPLACE_EXISTING);
            return yearMonth + "/" + newFilename;
        } catch (Exception e) {
            return tempPath;
        }
    }

    /**
     * Run Tesseract OCR on the image.
     * 双 PSM 模式：PSM6（结构化块）+ PSM11（稀疏文本）分别识别，
     * 合并后一起解析，提高对大号孤立数字（如橙色分数）的识别率。
     * Returns map with keys: examineeName, score, rawText
     */
    public Map<String, String> ocrImage(File imageFile) {
        Map<String, String> result = new HashMap<>();
        if (imageFile == null || !imageFile.exists()) return result;
        try {
            String text6  = runTesseract(imageFile, "6");
            String text11 = runTesseract(imageFile, "11");
            String combined = text6 + "\n" + text11;

            result.put("rawText", "=== PSM6 ===\n" + text6 + "\n=== PSM11 ===\n" + text11);

            if (combined.length() > 5) {
                parseOcrText(combined, result);
            }
        } catch (Exception e) {
            result.put("rawText", "OCR执行失败: " + e.getMessage());
        }
        return result;
    }

    private String runTesseract(File imageFile, String psm) throws Exception {
        List<String> cmd = new java.util.ArrayList<>();
        cmd.add(tesseractExe);
        cmd.add(imageFile.getAbsolutePath());
        cmd.add("stdout");
        cmd.add("-l"); cmd.add("chi_sim+eng");
        cmd.add("--psm"); cmd.add(psm);

        ProcessBuilder pb = new ProcessBuilder(cmd);
        pb.redirectErrorStream(false);
        if (tessdataDir != null && !tessdataDir.isBlank()) {
            pb.environment().put("TESSDATA_PREFIX", tessdataDir);
        }
        Process process = pb.start();
        String text = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        process.waitFor();
        return text;
    }

    /**
     * 解析 OCR 文本，提取姓名和成绩。
     *
     * 已知问题（来自实际识别样例）：
     *  - Tesseract 对汉字逐字加空格："王 召 明"、"答 题 人"
     *  - 大号橙色分数（75）可能完全识别不到
     *  - 手机状态栏（"10:05 ... 97%"）会引入干扰数字
     *
     * 处理步骤：
     *  0. 预处理：合并相邻汉字间的空格；规范化常见标签
     *  1. 过滤噪声行（状态栏、英文乱码、纯标点）
     *  2. 找"答题人"→ 取其后的姓名行
     *  3. 找分数：先在答题人同行/姓名行找；再在全文找独立数字行；排除总分/答对/时间等干扰
     *  4. 兜底：水印频率法找姓名
     */
    private void parseOcrText(String rawText, Map<String, String> result) {

        // ── 0. 预处理 ─────────────────────────────────────────────
        // 合并相邻汉字间的空格（最多循环 4 次处理长名字）
        String text = rawText;
        for (int i = 0; i < 4; i++) {
            text = text.replaceAll("([\\u4e00-\\u9fa5]) +([\\u4e00-\\u9fa5])", "$1$2");
        }
        // 规范化常见标签，去掉中间空格
        text = text.replaceAll("答\\s*题\\s*人", "答题人")
                   .replaceAll("总\\s*分", "总分")
                   .replaceAll("答\\s*对", "答对")
                   .replaceAll("共\\s*(\\d+)\\s*题", "共$1题");

        String[] lines = text.split("[\\r\\n]+");

        // ── 1. 过滤噪声行 ─────────────────────────────────────────
        // 噪声行特征：手机状态栏（含%且含:）、纯 ASCII 乱码、只有标点/空格
        java.util.function.Predicate<String> isNoiseLine = line -> {
            String t = line.trim();
            if (t.isEmpty()) return true;
            // 状态栏：同时含有 "%" 和 ":"（如 "10:05 ... 97%"）
            if (t.contains("%") && t.contains(":")) return true;
            // 无中文且无纯数字内容（纯英文乱码行）
            boolean hasChinese = t.matches(".*[\\u4e00-\\u9fa5].*");
            boolean hasDigit   = t.matches(".*\\d.*");
            if (!hasChinese && !hasDigit) return true;
            return false;
        };

        // ── 2. 定位"答题人" ───────────────────────────────────────
        int answerIdx = -1;
        for (int i = 0; i < lines.length; i++) {
            if (!isNoiseLine.test(lines[i]) && lines[i].contains("答题人")) {
                answerIdx = i; break;
            }
        }

        int nameLineIdx = -1;

        if (answerIdx >= 0) {
            String answerLine = lines[answerIdx];

            // 检查答题人同行是否含分数（右卡 75 与标签同高的情况）
            String stripped = answerLine.replaceAll("答题人", "")
                .replaceAll("总分\\s*\\d+", "").replaceAll("\\d{4,}", "");
            String scoreHere = extractScore(stripped);
            if (scoreHere != null) result.put("score", scoreHere);

            // 检查答题人同行是否含姓名
            String nameCandidate = answerLine.replaceAll("答题人", "")
                .replaceAll("\\d+", "").replaceAll("[A-Za-z@#$%^&*()_+=\\[\\]{};:'\"<>,.?/\\\\|`~!-]", "").trim();
            Matcher inlineName = Pattern.compile("[\\u4e00-\\u9fa5]{2,4}").matcher(nameCandidate);
            if (inlineName.find()) {
                result.put("examineeName", inlineName.group());
                nameLineIdx = answerIdx;
            }

            // 向后最多 4 行找姓名行
            if (!result.containsKey("examineeName")) {
                for (int i = answerIdx + 1; i < Math.min(answerIdx + 5, lines.length); i++) {
                    String line = lines[i].trim();
                    if (isNoiseLine.test(line)) continue;
                    if (line.matches("[\\d\\s.]+")) continue;
                    if (line.contains("总分") || line.contains("答对") || line.contains("共") ||
                        line.contains("解析") || line.contains("恭喜") || line.contains("查看")) continue;
                    Matcher nm = Pattern.compile("[\\u4e00-\\u9fa5]{2,4}").matcher(line);
                    if (nm.find()) {
                        result.put("examineeName", nm.group());
                        nameLineIdx = i;
                        // 同行找分数
                        if (!result.containsKey("score")) {
                            String s = extractScore(line.replaceAll("总分\\s*\\d+", "").replaceAll("\\d{4,}", ""));
                            if (s != null) result.put("score", s);
                        }
                        break;
                    }
                }
            }

            // 姓名行后 3 行内找分数（排除总分/答对/共X题行）
            if (!result.containsKey("score") && nameLineIdx >= 0) {
                for (int i = nameLineIdx + 1; i < Math.min(nameLineIdx + 4, lines.length); i++) {
                    String line = lines[i].trim();
                    if (isNoiseLine.test(line)) continue;
                    if (line.contains("总分") || line.contains("答对") ||
                        line.contains("共") || line.contains("题")) continue;
                    String s = extractScore(line.replaceAll("\\d{4,}", ""));
                    if (s != null) { result.put("score", s); break; }
                }
            }
        }

        // ── 3. 全文兜底找成绩（逐行扫，跳过所有干扰行）────────────
        // 注意："答对" 是标签，其紧接的下一个数字行是答对题数（如15），不是分数，必须跳过
        if (!result.containsKey("score")) {
            boolean skipNextNumber = false;  // 遇到"答对"标签后，跳过下一个纯数字行
            for (String line : lines) {
                String t = line.trim();
                if (isNoiseLine.test(t)) continue;
                // 碰到"答对"或"共X题"或"总分"，标记跳过，并继续
                if (t.contains("总分") || t.contains("答对") || t.contains("共") || t.contains("题")) {
                    skipNextNumber = true;
                    continue;
                }
                if (t.contains(":") || t.contains("%")) continue;
                // 纯数字行
                if (t.matches("\\d{1,3}")) {
                    if (skipNextNumber) { skipNextNumber = false; continue; }  // 这是答对题数，跳过
                    int n = Integer.parseInt(t);
                    if (n >= 1 && n <= 100) { result.put("score", String.valueOf(n)); break; }
                } else {
                    skipNextNumber = false;
                }
            }
        }

        // ── 4. 全文兜底找姓名（水印频率法）──────────────────────────
        if (!result.containsKey("examineeName")) {
            Map<String, Integer> freq = new java.util.LinkedHashMap<>();
            Matcher wm = Pattern.compile("[\\u4e00-\\u9fa5]{2,4}").matcher(text);
            while (wm.find()) {
                String w = wm.group();
                if (!w.matches("答题人|总分|答对|共.*题|查看|解析|恭喜|抽奖|机会|考试|成绩|得分|包装|网红|酸奶|您获|次抽|卜的")) {
                    freq.merge(w, 1, Integer::sum);
                }
            }
            freq.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .ifPresent(e -> result.put("examineeName", e.getKey()));
        }
    }

    /** 从字符串中提取第一个 1-100 范围的独立整数，找不到返回 null */
    private String extractScore(String text) {
        // 不能紧邻其他数字或小数点
        Matcher m = Pattern.compile("(?<![\\d.])(\\d{1,3})(?![\\d.])").matcher(text);
        while (m.find()) {
            int n = Integer.parseInt(m.group(1));
            if (n >= 1 && n <= 100) return String.valueOf(n);
        }
        return null;
    }

    public List<Map<String, Object>> getAll() {
        return jdbcTemplate.queryForList(
            "SELECT id, exam_name, examinee_name, score, total_score, " +
            "correct_count, total_count, image_path, exam_date, created_at " +
            "FROM license_exam_score ORDER BY created_at DESC"
        );
    }

    public long save(Map<String, Object> data) {
        String examineeName = str(data.get("examineeName"));
        String tempImagePath = str(data.get("imagePath"));
        String finalImagePath = renameImage(tempImagePath, examineeName);

        String sql =
            "INSERT INTO license_exam_score " +
            "(exam_name, examinee_name, score, total_score, correct_count, total_count, image_path, exam_date) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        final String fp = finalImagePath;
        jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, str(data.get("examName")));
            ps.setString(2, examineeName);
            ps.setObject(3, toInt(data.get("score")));
            ps.setObject(4, toInt(data.get("totalScore")));
            ps.setObject(5, toInt(data.get("correctCount")));
            ps.setObject(6, toInt(data.get("totalCount")));
            ps.setString(7, fp);
            String dateStr = str(data.get("examDate"));
            ps.setObject(8, (dateStr != null && !dateStr.isBlank()) ? Date.valueOf(dateStr) : null);
            return ps;
        }, keyHolder);

        return keyHolder.getKey() != null ? keyHolder.getKey().longValue() : 0;
    }

    public void delete(long id) {
        jdbcTemplate.update("DELETE FROM license_exam_score WHERE id = ?", id);
    }

    // ──── helpers ────

    private String str(Object v) {
        if (v == null) return null;
        String s = v.toString().trim();
        return s.isEmpty() ? null : s;
    }

    private Integer toInt(Object v) {
        if (v == null) return null;
        String s = v.toString().trim();
        if (s.isEmpty()) return null;
        try { return Integer.parseInt(s); }
        catch (NumberFormatException e) { return null; }
    }

    private String getFileExtension(String filename) {
        if (filename == null) return ".jpg";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot).toLowerCase() : ".jpg";
    }

    private String sanitizeFilename(String name) {
        if (name == null || name.isBlank()) return "unknown";
        return name.replaceAll("[^\\w\\u4e00-\\u9fa5]", "").trim();
    }
}