package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/chabao")
public class ChabaoJianyaController {

    private static final String TABLE_NAME = "chabao_jianya_data";
    private static final String PAGE_KEY   = "chabao-jianya";
    private static final String CSV_URL =
        "http://192.168.5.96:7080/webroot/decision/view/report" +
        "?viewlet=symes%2FCAYRF357.cpt&op=export&format=csv";

    // CSV 列名顺序（与建表顺序一致）
    private static final String[] COL_NAMES = {
        "jianya_date", "keshi", "pici_hao", "order_no",
        "barcode", "box_code", "check_count", "defect_count", "inspector"
    };
    // CSV 表头顺序
    private static final String[] CSV_HEADERS = {
        "检验日期", "课室", "批次号", "订单号", "条码号", "箱码", "检查片数", "不良片数", "检验人员"
    };

    private final JdbcTemplate jdbc;

    public ChabaoJianyaController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @org.springframework.web.bind.annotation.GetMapping("/pass-rate")
    public ResponseEntity<ApiResponse> passRate() {
        try {
            String sql =
                "SELECT jianya_date, keshi, pici_hao, order_no, box_code, " +
                "  SUM(CAST(NULLIF(TRIM(check_count), '') AS UNSIGNED))  AS total_check, " +
                "  SUM(CAST(NULLIF(TRIM(defect_count),'') AS UNSIGNED))  AS total_defect " +
                "FROM chabao_jianya_data " +
                "GROUP BY jianya_date, keshi, pici_hao, order_no, box_code " +
                "ORDER BY jianya_date, keshi, pici_hao, order_no, box_code";
            List<Map<String, Object>> rows = jdbc.queryForList(sql);
            return ResponseEntity.ok(ApiResponse.ok(rows, "查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }

    /**
     * POST /api/chabao/refresh
     * 从 FineReport 重新拉取 CSV，截断并重新写入 chabao_jianya_data 表。
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse> refresh() {
        try {
            List<String[]> rows = fetchCsvRows();
            if (rows.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.ok(null, "FineReport 返回空数据，未更新"));
            }

            // 截断旧数据
            jdbc.execute("TRUNCATE TABLE `" + TABLE_NAME + "`");

            // 批量插入
            String colsSql = buildColsSql();
            String phSql   = buildPlaceholders();
            String insertSql = "INSERT INTO `" + TABLE_NAME + "` (" + colsSql + ") VALUES (" + phSql + ")";

            List<Object[]> batch = new ArrayList<>();
            for (String[] r : rows) {
                batch.add(r);
            }
            jdbc.batchUpdate(insertSql, batch);

            // 更新 quality_page_config.updated_at
            jdbc.update("UPDATE quality_page_config SET updated_at = NOW() WHERE page_key = ?", PAGE_KEY);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("importedRows", rows.size());
            return ResponseEntity.ok(ApiResponse.ok(result, "数据刷新成功，共导入 " + rows.size() + " 行"));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("拆包检验数据刷新失败: " + e.getMessage()));
        }
    }

    // ── 私有辅助方法 ─────────────────────────────────────────────

    private List<String[]> fetchCsvRows() throws Exception {
        URL url = new URL(CSV_URL);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(15_000);
        conn.setReadTimeout(30_000);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0");

        Charset charset = StandardCharsets.UTF_8;
        String contentType = conn.getContentType();
        if (contentType != null && contentType.contains("charset=")) {
            String cs = contentType.substring(contentType.indexOf("charset=") + 8).trim();
            try { charset = Charset.forName(cs); } catch (Exception ignored) {}
        }

        List<String[]> rows = new ArrayList<>();
        // 向下填充的上一行值
        String[] lastVals = new String[COL_NAMES.length];
        Arrays.fill(lastVals, "");

        // 列头位置索引
        int[] colIdx = null;

        try (BufferedReader br = new BufferedReader(
                new InputStreamReader(conn.getInputStream(), charset))) {
            String line;
            boolean isFirst = true;
            while ((line = br.readLine()) != null) {
                String[] cells = parseCsvLine(line);
                if (isFirst) {
                    // 构建 CSV 表头 → 列索引映射
                    colIdx = new int[CSV_HEADERS.length];
                    Map<String, Integer> headerMap = new LinkedHashMap<>();
                    for (int i = 0; i < cells.length; i++) {
                        headerMap.put(cells[i].trim(), i);
                    }
                    for (int j = 0; j < CSV_HEADERS.length; j++) {
                        colIdx[j] = headerMap.getOrDefault(CSV_HEADERS[j], -1);
                    }
                    isFirst = false;
                    continue;
                }

                // 数据行：向下填充空单元格
                String[] rowVals = new String[COL_NAMES.length];
                for (int j = 0; j < COL_NAMES.length; j++) {
                    int idx = colIdx != null ? colIdx[j] : j;
                    String v = (idx >= 0 && idx < cells.length) ? cells[idx].trim() : "";
                    if (!v.isEmpty()) {
                        lastVals[j] = v;
                    }
                    rowVals[j] = lastVals[j];
                }
                rows.add(rowVals);
            }
        }
        return rows;
    }

    /** 简单CSV行解析（支持引号包裹字段） */
    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    sb.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                fields.add(sb.toString());
                sb.setLength(0);
            } else {
                sb.append(c);
            }
        }
        fields.add(sb.toString());
        return fields.toArray(new String[0]);
    }

    private String buildColsSql() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < COL_NAMES.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append('`').append(COL_NAMES[i]).append('`');
        }
        return sb.toString();
    }

    private String buildPlaceholders() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < COL_NAMES.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append('?');
        }
        return sb.toString();
    }
}
