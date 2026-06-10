package com.dailypm.service;

import com.dailypm.model.SurveyOption;
import com.dailypm.model.SurveyQuestion;
import com.dailypm.model.SurveyQuestionnaire;
import com.dailypm.model.SurveySubmission;
import com.dailypm.repository.SurveyRepository;
import com.dailypm.repository.SyStaffRosterRepository;
import com.dailypm.util.DingTalkUtil;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SurveyService {

    private final SurveyRepository repo;
    private final SyStaffRosterRepository syStaffRepo;
    private final JdbcTemplate oracleJdbc;
    private final JdbcTemplate jpLakeJdbc;

    @Value("${app.base-url}")
    private String baseUrl;

    @Value("${dingtalk.robot.client-id}")
    private String dingClientId;

    @Value("${dingtalk.robot.client-secret}")
    private String dingClientSecret;

    @Value("${app.cweifugai.id-column:employee_no}")
    private String cweifugaiIdColumn;

    @Value("${app.cweifugai.name-column:employee_name}")
    private String cweifugaiNameColumn;

    @Value("${app.cweifugai.dept-column:}")
    private String cweifugaiDeptColumn;

    @Value("${app.cweifugai.excluded-depts:}")
    private String excludedDeptsConfig;

    public SurveyService(SurveyRepository repo,
                         SyStaffRosterRepository syStaffRepo,
                         @Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbc,
                         @Qualifier("jpLakeJdbcTemplate") JdbcTemplate jpLakeJdbc) {
        this.repo = repo;
        this.syStaffRepo = syStaffRepo;
        this.oracleJdbc = oracleJdbc;
        this.jpLakeJdbc = jpLakeJdbc;
    }

    private String lookupEmployeeName(String employeeNo) {
        try {
            List<String> names = oracleJdbc.queryForList(
                "SELECT YZAD003 FROM MESDATA.YZAD_F WHERE YZAD001 = ?", String.class, employeeNo);
            return names.isEmpty() ? null : names.get(0);
        } catch (Exception e) {
            return null;
        }
    }

    // ===== Questionnaire =====

    public List<SurveyQuestionnaire> getAllQuestionnaires() {
        return repo.findAllQuestionnaires();
    }

    public SurveyQuestionnaire getQuestionnaireWithDetail(int id) {
        SurveyQuestionnaire qn = repo.findQuestionnaireById(id);
        if (qn == null) throw new RuntimeException("问卷不存在: " + id);
        List<SurveyQuestion> questions = repo.findQuestionsByQuestionnaire(id);
        for (SurveyQuestion q : questions) {
            if (!"text".equals(q.getQuestionType())) {
                q.setOptions(repo.findOptionsByQuestion(q.getId()));
            }
        }
        qn.setQuestions(questions);
        return qn;
    }

    public SurveyQuestionnaire createQuestionnaire(String name, String description) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("问卷名称不能为空");
        int id = repo.insertQuestionnaire(name, description);
        return repo.findQuestionnaireById(id);
    }

    public SurveyQuestionnaire updateQuestionnaire(int id, String name, String description) {
        SurveyQuestionnaire existing = repo.findQuestionnaireById(id);
        if (existing == null) throw new RuntimeException("问卷不存在: " + id);
        if (name == null || name.isBlank()) throw new IllegalArgumentException("问卷名称不能为空");
        repo.updateQuestionnaire(id, name, description);
        return repo.findQuestionnaireById(id);
    }

    public void deleteQuestionnaire(int id) {
        SurveyQuestionnaire existing = repo.findQuestionnaireById(id);
        if (existing == null) throw new RuntimeException("问卷不存在: " + id);
        repo.deleteQuestionnaire(id);
    }

    public SurveyQuestionnaire copyQuestionnaire(int sourceId, String newName) {
        SurveyQuestionnaire source = getQuestionnaireWithDetail(sourceId);
        String name = (newName != null && !newName.isBlank()) ? newName : source.getName() + "（副本）";
        int newQnId = repo.insertQuestionnaire(name, source.getDescription());
        if (source.getQuestions() != null) {
            for (SurveyQuestion q : source.getQuestions()) {
                int newQId = repo.insertQuestion(newQnId, q.getOrderNum(),
                    q.getQuestionText(), q.getQuestionType(),
                    q.getIsRequired() != null ? q.getIsRequired() : 1);
                if (q.getOptions() != null) {
                    for (SurveyOption o : q.getOptions()) {
                        repo.insertOption(newQId, o.getOptionText(),
                            o.getOptionScore() != null ? o.getOptionScore() : 0,
                            o.getOrderNum() != null ? o.getOrderNum() : 0);
                    }
                }
            }
        }
        return getQuestionnaireWithDetail(newQnId);
    }

    // ===== Question =====

    public SurveyQuestion addQuestion(int questionnaireId, String text, String type, int required) {
        SurveyQuestionnaire qn = repo.findQuestionnaireById(questionnaireId);
        if (qn == null) throw new RuntimeException("问卷不存在: " + questionnaireId);
        if (text == null || text.isBlank()) throw new IllegalArgumentException("题目内容不能为空");
        List<SurveyQuestion> existing = repo.findQuestionsByQuestionnaire(questionnaireId);
        int order = existing.size() + 1;
        int id = repo.insertQuestion(questionnaireId, order, text, type, required);
        return repo.findQuestionById(id);
    }

    public SurveyQuestion updateQuestion(int id, String text, String type, int required) {
        SurveyQuestion q = repo.findQuestionById(id);
        if (q == null) throw new RuntimeException("题目不存在: " + id);
        if (text == null || text.isBlank()) throw new IllegalArgumentException("题目内容不能为空");
        repo.updateQuestion(id, text, type, required);
        return repo.findQuestionById(id);
    }

    public void deleteQuestion(int id) {
        SurveyQuestion q = repo.findQuestionById(id);
        if (q == null) throw new RuntimeException("题目不存在: " + id);
        repo.deleteQuestion(id);
    }

    public List<SurveyOption> getOptions(int questionId) {
        return repo.findOptionsByQuestion(questionId);
    }

    // ===== Option =====

    public SurveyOption addOption(int questionId, String text, int score, int orderNum) {
        SurveyQuestion q = repo.findQuestionById(questionId);
        if (q == null) throw new RuntimeException("题目不存在: " + questionId);
        if (text == null || text.isBlank()) throw new IllegalArgumentException("选项内容不能为空");
        int id = repo.insertOption(questionId, text, score, orderNum);
        List<SurveyOption> opts = repo.findOptionsByQuestion(questionId);
        return opts.stream().filter(o -> o.getId() == id).findFirst().orElse(null);
    }

    public void updateOption(int id, String text, int score, int orderNum) {
        repo.updateOption(id, text, score, orderNum);
    }

    public void deleteOption(int id) {
        repo.deleteOption(id);
    }

    // ===== Submission =====

    public SurveySubmission submitAnswers(int questionnaireId, String employeeNo, String answersJson) {
        SurveyQuestionnaire qn = repo.findQuestionnaireById(questionnaireId);
        if (qn == null) throw new RuntimeException("问卷不存在: " + questionnaireId);
        if (employeeNo == null || employeeNo.isBlank()) throw new IllegalArgumentException("员工编号不能为空");
        String employeeName = syStaffRepo.lookupNameByEmployeeNo(employeeNo);
        // 同一问卷同一人：已存在则更新，否则新增（跨问卷相互独立）
        Integer existingId = repo.findSubmissionIdByQnAndEmp(questionnaireId, employeeNo);
        if (existingId != null) {
            repo.updateSubmissionByQnAndEmp(questionnaireId, employeeNo, employeeName, answersJson);
            List<SurveySubmission> list = repo.findSubmissionsByQuestionnaire(questionnaireId);
            final int fId = existingId;
            return list.stream().filter(s -> s.getId() != null && s.getId() == fId).findFirst().orElse(null);
        } else {
            int id = repo.insertSubmission(questionnaireId, employeeNo, employeeName, answersJson);
            List<SurveySubmission> list = repo.findSubmissionsByQuestionnaire(questionnaireId);
            return list.stream().filter(s -> s.getId() == id).findFirst().orElse(null);
        }
    }

    public List<SurveySubmission> getSubmissions(int questionnaireId) {
        List<SurveySubmission> list = repo.findSubmissionsByQuestionnaire(questionnaireId);
        // 对历史遗留的 null 姓名记录，批量从 jp_lake 补全
        List<String> missing = list.stream()
            .filter(s -> (s.getEmployeeName() == null || s.getEmployeeName().isBlank())
                      && s.getEmployeeNo() != null && !s.getEmployeeNo().isBlank())
            .map(SurveySubmission::getEmployeeNo)
            .distinct()
            .collect(Collectors.toList());
        if (!missing.isEmpty()) {
            Map<String, String> nameMap = new java.util.HashMap<>();
            for (String empNo : missing) {
                String n = syStaffRepo.lookupNameByEmployeeNo(empNo);
                if (n != null) nameMap.put(empNo, n);
            }
            list.forEach(s -> {
                if ((s.getEmployeeName() == null || s.getEmployeeName().isBlank()) && s.getEmployeeNo() != null) {
                    s.setEmployeeName(nameMap.get(s.getEmployeeNo()));
                }
            });
        }
        return list;
    }

    // ===== Notify Users =====

    public List<Map<String, Object>> getNotifyUsers(int questionnaireId) {
        return repo.findNotifyUsers(questionnaireId);
    }

    public void saveNotifyUsers(int questionnaireId, List<String> userIds) {
        if (userIds == null || userIds.isEmpty()) return;
        for (String userId : userIds) {
            if (userId == null || userId.isBlank()) continue;
            String name = syStaffRepo.lookupNameByEmployeeNo(userId.trim());
            repo.insertNotifyUser(questionnaireId, userId.trim(), name);
        }
    }

    /** 判断员工是否属于排除部门（总经室、红安基地等），是则返回 true */
    private boolean isExcludedDept(String employeeNo) {
        if (cweifugaiDeptColumn == null || cweifugaiDeptColumn.isBlank()) return false;
        if (excludedDeptsConfig == null || excludedDeptsConfig.isBlank()) return false;
        try {
            List<String> depts = jpLakeJdbc.queryForList(
                "SELECT `" + cweifugaiDeptColumn + "` FROM cweifugai_ry WHERE `" + cweifugaiIdColumn + "` = ? LIMIT 1",
                String.class, employeeNo);
            if (depts.isEmpty()) return false;
            String dept = depts.get(0);
            if (dept == null || dept.isBlank()) return true;
            return Arrays.stream(excludedDeptsConfig.split(","))
                .map(String::trim)
                .anyMatch(excluded -> excluded.equals(dept));
        } catch (Exception e) {
            return false;
        }
    }

    // ===== DingTalk Push =====

    public void notifyDingTalk(int questionnaireId) throws Exception {
        SurveyQuestionnaire qn = repo.findQuestionnaireById(questionnaireId);
        if (qn == null) throw new RuntimeException("问卷不存在: " + questionnaireId);
        List<Map<String, Object>> notifyUsers = repo.findNotifyUsers(questionnaireId);
        if (notifyUsers.isEmpty()) {
            throw new RuntimeException("该问卷未配置推送人员，请先点击[推送钉钉]选择人员后再推送");
        }
        String title = "📋 问卷调查通知";
        for (Map<String, Object> user : notifyUsers) {
            String userId = String.valueOf(user.get("employee_no"));
            String fillUrl = baseUrl + "/survey-fill.html?id=" + questionnaireId + "&emp=" + userId;
            String content = "您好！请填写《" + qn.getName() + "》\n\n"
                    + "点击链接开始填写：[立即填写](" + fillUrl + ")\n\n"
                    + fillUrl;
            DingTalkUtil.batchSend(dingClientId, dingClientSecret,
                    java.util.Collections.singletonList(userId), title, content);
        }
    }

    public void notifyDingTalkCustom(int questionnaireId, List<String> userIds) throws Exception {
        SurveyQuestionnaire qn = repo.findQuestionnaireById(questionnaireId);
        if (qn == null) throw new RuntimeException("问卷不存在: " + questionnaireId);
        if (userIds == null || userIds.isEmpty()) throw new IllegalArgumentException("请至少选择一名员工");
        String title = "📋 问卷调查通知";
        for (String userId : userIds) {
            if (isExcludedDept(userId)) continue;
            String fillUrl = baseUrl + "/survey-fill.html?id=" + questionnaireId + "&emp=" + userId;
            String content = "您好！请填写《" + qn.getName() + "》\n\n"
                    + "点击链接开始填写：[立即填写](" + fillUrl + ")\n\n"
                    + fillUrl;
            DingTalkUtil.batchSend(dingClientId, dingClientSecret,
                    java.util.Collections.singletonList(userId), title, content);
        }
    }

    // ===== 月度课室满意度统计 =====

    public Map<String, Object> getSectionStats(int questionnaireId) {
        // 1. 获取问卷及全部题目+选项
        SurveyQuestionnaire detail = getQuestionnaireWithDetail(questionnaireId);
        List<SurveyQuestion> questions = detail.getQuestions() != null ? detail.getQuestions() : new ArrayList<>();

        // 2. 构建分数映射：questionId -> optionText -> score
        Map<Integer, Map<String, Integer>> scoreMap = new LinkedHashMap<>();
        int maxPossibleScore = 0;
        for (SurveyQuestion q : questions) {
            Map<String, Integer> optMap = new LinkedHashMap<>();
            int maxScore = 0;
            List<SurveyOption> opts = q.getOptions();
            if (opts != null) {
                for (SurveyOption opt : opts) {
                    int s = opt.getOptionScore() != null ? opt.getOptionScore() : 0;
                    optMap.put(opt.getOptionText(), s);
                    if (s > maxScore) maxScore = s;
                }
            }
            scoreMap.put(q.getId(), optMap);
            maxPossibleScore += maxScore;
        }

        // 3. 计算每个提交记录的得分
        List<SurveySubmission> subs = repo.findSubmissionsByQuestionnaire(questionnaireId);
        Map<String, Integer> empScoreMap = new HashMap<>();
        for (SurveySubmission sub : subs) {
            if (sub.getEmployeeNo() == null) continue;
            int score = computeSubmissionScore(sub.getAnswers(), scoreMap);
            empScoreMap.put(sub.getEmployeeNo(), score);
        }

        // 4. 按课室聚合
        List<Map<String, Object>> sections = syStaffRepo.findAllDistinctSections();
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Map<String, Object> sec : sections) {
            String dept = (String) sec.get("dept");
            String sectionName = (String) sec.get("section_name");
            List<String> empNos = syStaffRepo.findEmployeeNosBySection(dept, sectionName);

            int participants = 0;
            int totalScore = 0;
            for (String empNo : empNos) {
                if (empScoreMap.containsKey(empNo)) {
                    participants++;
                    totalScore += empScoreMap.get(empNo);
                }
            }
            if (participants == 0) continue;

            double avgScore = (double) totalScore / participants;
            double satRate = (maxPossibleScore > 0)
                ? (double) totalScore / ((double) maxPossibleScore * participants) * 100
                : 0;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("dept", dept);
            row.put("sectionName", sectionName);
            row.put("participants", participants);
            row.put("avgScore", Math.round(avgScore * 100.0) / 100.0);
            row.put("satisfactionRate", Math.round(satRate * 100.0) / 100.0);
            rows.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("questionnaireName", detail.getName());
        result.put("maxPossibleScore", maxPossibleScore);
        result.put("sections", rows);
        return result;
    }

    private int computeSubmissionScore(String answersJson, Map<Integer, Map<String, Integer>> scoreMap) {
        if (answersJson == null || answersJson.isBlank()) return 0;
        int total = 0;
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(answersJson);
            if (root.isArray()) {
                for (JsonNode item : root) {
                    int qId = item.path("questionId").asInt(0);
                    String answer = item.path("answer").asText("").trim();
                    Map<String, Integer> optMap = scoreMap.get(qId);
                    if (optMap == null || answer.isEmpty()) continue;
                    Integer s = optMap.get(answer);
                    if (s != null) {
                        total += s;
                    } else {
                        // 多选题：答案以逗号分隔
                        for (String part : answer.split(",")) {
                            Integer ms = optMap.get(part.trim());
                            if (ms != null) total += ms;
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
        return total;
    }
}
