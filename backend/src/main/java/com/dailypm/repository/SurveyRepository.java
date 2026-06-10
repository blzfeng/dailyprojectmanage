package com.dailypm.repository;

import com.dailypm.model.SurveyOption;
import com.dailypm.model.SurveyQuestion;
import com.dailypm.model.SurveyQuestionnaire;
import com.dailypm.model.SurveySubmission;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import jakarta.annotation.PostConstruct;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public class SurveyRepository {

    private final JdbcTemplate jdbc;

    public SurveyRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostConstruct
    public void initTables() {
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS survey_questionnaire (" +
            "  id INT AUTO_INCREMENT PRIMARY KEY," +
            "  name VARCHAR(255) NOT NULL," +
            "  description TEXT," +
            "  status TINYINT DEFAULT 1," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS survey_question (" +
            "  id INT AUTO_INCREMENT PRIMARY KEY," +
            "  questionnaire_id INT NOT NULL," +
            "  order_num INT DEFAULT 0," +
            "  question_text TEXT NOT NULL," +
            "  question_type VARCHAR(20) DEFAULT 'single'," +
            "  is_required TINYINT DEFAULT 1," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS survey_option (" +
            "  id INT AUTO_INCREMENT PRIMARY KEY," +
            "  question_id INT NOT NULL," +
            "  option_text VARCHAR(500) NOT NULL," +
            "  option_score INT DEFAULT 0," +
            "  order_num INT DEFAULT 0," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS survey_submission (" +
            "  id INT AUTO_INCREMENT PRIMARY KEY," +
            "  questionnaire_id INT NOT NULL," +
            "  employee_no VARCHAR(50) NOT NULL," +
            "  employee_name VARCHAR(100) DEFAULT NULL," +
            "  submit_time DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "  answers MEDIUMTEXT," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
        // 兼容已存在的旧表，按需补字段
        try {
            jdbc.execute("ALTER TABLE survey_submission ADD COLUMN employee_name VARCHAR(100) DEFAULT NULL");
        } catch (Exception ignored) {}

        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS survey_qn_notify (" +
            "  id INT AUTO_INCREMENT PRIMARY KEY," +
            "  questionnaire_id INT NOT NULL," +
            "  employee_no VARCHAR(100) NOT NULL," +
            "  employee_name VARCHAR(200)," +
            "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "  UNIQUE KEY uk_qn_emp (questionnaire_id, employee_no)" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );

        // Seed default questionnaire if none exists
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM survey_questionnaire", Integer.class);
        if (count == null || count == 0) {
            seedDefaultQuestionnaire();
        }
    }

    private void seedDefaultQuestionnaire() {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_questionnaire (name, description, status) VALUES (?, ?, 1)",
                Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, "社团满意度调查问卷");
            ps.setString(2, "公司社团活动满意度调查");
            return ps;
        }, kh);
        int qnId = kh.getKey().intValue();

        insertSeedQuestion(qnId, 1, "您参与的社团是？（可多选）", "multi", 1,
            new String[]{"跑团", "智能体", "神封手", "读书会"},
            new int[]{0, 0, 0, 0});
        insertSeedQuestion(qnId, 2, "你对公司当前社团活动的整体满意度如何?", "single", 1,
            new String[]{"非常满意（5分）", "比较满意（4分）", "比较不满意（3分）", "非常不满意（1分）"},
            new int[]{5, 4, 3, 1});
        insertSeedQuestion(qnId, 3, "您认为当前社团的活动内容，是否符合你的兴趣与需求?", "single", 1,
            new String[]{"完全符合（5分）", "比较符合（4分）", "不太符合（3分）", "完全不符合（1分）"},
            new int[]{5, 4, 3, 1});
        insertSeedQuestion(qnId, 4, "您对社团活动的时间安排、场地/物料、组织流程等环节的满意度如何?", "single", 1,
            new String[]{"非常满意（5分）", "比较满意（4分）", "比较不满意（3分）", "非常不满意（1分）"},
            new int[]{5, 4, 3, 1});
        insertSeedQuestion(qnId, 5, "您对参与公司社团活动的主动参与意愿如何?", "single", 1,
            new String[]{"极高，每次都主动报名（5分）", "较高，有空就参与（3分）", "一般，被动参与（2分）"},
            new int[]{5, 3, 2});
        insertSeedQuestion(qnId, 6,
            "对于公司社团活动的优化、内容调整、组织改进等方面，您有哪些具体的建议或想法?（请自由填写）",
            "text", 0, new String[]{}, new int[]{});
    }

    private void insertSeedQuestion(int qnId, int order, String text, String type, int required,
                                     String[] options, int[] scores) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_question (questionnaire_id, order_num, question_text, question_type, is_required) VALUES (?,?,?,?,?)",
                Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, qnId);
            ps.setInt(2, order);
            ps.setString(3, text);
            ps.setString(4, type);
            ps.setInt(5, required);
            return ps;
        }, kh);
        int qId = kh.getKey().intValue();
        for (int i = 0; i < options.length; i++) {
            final int idx = i;
            final int qIdFinal = qId;
            jdbc.update(
                "INSERT INTO survey_option (question_id, option_text, option_score, order_num) VALUES (?,?,?,?)",
                qIdFinal, options[idx], scores[idx], idx + 1);
        }
    }

    // ===== Questionnaire =====

    public List<SurveyQuestionnaire> findAllQuestionnaires() {
        return jdbc.query(
            "SELECT q.*, IFNULL(u.cnt, 0) AS notify_count " +
            "FROM survey_questionnaire q " +
            "LEFT JOIN (" +
            "  SELECT questionnaire_id, COUNT(DISTINCT employee_no) AS cnt FROM (" +
            "    SELECT questionnaire_id, employee_no FROM survey_qn_notify" +
            "    UNION" +
            "    SELECT questionnaire_id, employee_no FROM survey_submission" +
            "  ) t GROUP BY questionnaire_id" +
            ") u ON q.id = u.questionnaire_id " +
            "ORDER BY q.id",
            (rs, rn) -> {
                SurveyQuestionnaire q = new SurveyQuestionnaire();
                q.setId(rs.getInt("id"));
                q.setName(rs.getString("name"));
                q.setDescription(rs.getString("description"));
                q.setStatus(rs.getInt("status"));
                q.setNotifyCount(rs.getInt("notify_count"));
                Timestamp ca = rs.getTimestamp("created_at");
                if (ca != null) q.setCreatedAt(ca.toLocalDateTime());
                Timestamp ua = rs.getTimestamp("updated_at");
                if (ua != null) q.setUpdatedAt(ua.toLocalDateTime());
                return q;
            });
    }

    // ===== Notify Users =====

    public List<java.util.Map<String, Object>> findNotifyUsers(int questionnaireId) {
        return jdbc.queryForList(
            "SELECT employee_no, employee_name FROM survey_qn_notify WHERE questionnaire_id=? ORDER BY id",
            questionnaireId);
    }

    public void insertNotifyUser(int questionnaireId, String employeeNo, String employeeName) {
        jdbc.update(
            "INSERT IGNORE INTO survey_qn_notify (questionnaire_id, employee_no, employee_name) VALUES (?,?,?)",
            questionnaireId, employeeNo, employeeName);
    }

    public void clearNotifyUsers(int questionnaireId) {
        jdbc.update("DELETE FROM survey_qn_notify WHERE questionnaire_id=?", questionnaireId);
    }

    public SurveyQuestionnaire findQuestionnaireById(int id) {
        List<SurveyQuestionnaire> list = jdbc.query(
            "SELECT * FROM survey_questionnaire WHERE id = ?",
            (rs, rn) -> {
                SurveyQuestionnaire q = new SurveyQuestionnaire();
                q.setId(rs.getInt("id"));
                q.setName(rs.getString("name"));
                q.setDescription(rs.getString("description"));
                q.setStatus(rs.getInt("status"));
                Timestamp ca = rs.getTimestamp("created_at");
                if (ca != null) q.setCreatedAt(ca.toLocalDateTime());
                Timestamp ua = rs.getTimestamp("updated_at");
                if (ua != null) q.setUpdatedAt(ua.toLocalDateTime());
                return q;
            }, id);
        return list.isEmpty() ? null : list.get(0);
    }

    public int insertQuestionnaire(String name, String description) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_questionnaire (name, description, status) VALUES (?,?,1)",
                Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, name);
            ps.setString(2, description != null ? description : "");
            return ps;
        }, kh);
        return kh.getKey().intValue();
    }

    public void updateQuestionnaire(int id, String name, String description) {
        jdbc.update("UPDATE survey_questionnaire SET name=?, description=?, updated_at=NOW() WHERE id=?",
            name, description != null ? description : "", id);
    }

    public void deleteQuestionnaire(int id) {
        List<SurveyQuestion> questions = findQuestionsByQuestionnaire(id);
        for (SurveyQuestion q : questions) {
            jdbc.update("DELETE FROM survey_option WHERE question_id=?", q.getId());
        }
        jdbc.update("DELETE FROM survey_question WHERE questionnaire_id=?", id);
        jdbc.update("DELETE FROM survey_questionnaire WHERE id=?", id);
    }

    // ===== Question =====

    public List<SurveyQuestion> findQuestionsByQuestionnaire(int questionnaireId) {
        return jdbc.query(
            "SELECT * FROM survey_question WHERE questionnaire_id=? ORDER BY order_num, id",
            (rs, rn) -> {
                SurveyQuestion q = new SurveyQuestion();
                q.setId(rs.getInt("id"));
                q.setQuestionnaireId(rs.getInt("questionnaire_id"));
                q.setOrderNum(rs.getInt("order_num"));
                q.setQuestionText(rs.getString("question_text"));
                q.setQuestionType(rs.getString("question_type"));
                q.setIsRequired(rs.getInt("is_required"));
                Timestamp ca = rs.getTimestamp("created_at");
                if (ca != null) q.setCreatedAt(ca.toLocalDateTime());
                Timestamp ua = rs.getTimestamp("updated_at");
                if (ua != null) q.setUpdatedAt(ua.toLocalDateTime());
                return q;
            }, questionnaireId);
    }

    public int insertQuestion(int questionnaireId, int orderNum, String text, String type, int required) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_question (questionnaire_id, order_num, question_text, question_type, is_required) VALUES (?,?,?,?,?)",
                Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, questionnaireId);
            ps.setInt(2, orderNum);
            ps.setString(3, text);
            ps.setString(4, type != null ? type : "single");
            ps.setInt(5, required);
            return ps;
        }, kh);
        return kh.getKey().intValue();
    }

    public void updateQuestion(int id, String text, String type, int required) {
        jdbc.update("UPDATE survey_question SET question_text=?, question_type=?, is_required=?, updated_at=NOW() WHERE id=?",
            text, type, required, id);
    }

    public void deleteQuestion(int id) {
        jdbc.update("DELETE FROM survey_option WHERE question_id=?", id);
        jdbc.update("DELETE FROM survey_question WHERE id=?", id);
    }

    public SurveyQuestion findQuestionById(int id) {
        List<SurveyQuestion> list = jdbc.query(
            "SELECT * FROM survey_question WHERE id=?",
            (rs, rn) -> {
                SurveyQuestion q = new SurveyQuestion();
                q.setId(rs.getInt("id"));
                q.setQuestionnaireId(rs.getInt("questionnaire_id"));
                q.setOrderNum(rs.getInt("order_num"));
                q.setQuestionText(rs.getString("question_text"));
                q.setQuestionType(rs.getString("question_type"));
                q.setIsRequired(rs.getInt("is_required"));
                return q;
            }, id);
        return list.isEmpty() ? null : list.get(0);
    }

    // ===== Option =====

    public List<SurveyOption> findOptionsByQuestion(int questionId) {
        return jdbc.query(
            "SELECT * FROM survey_option WHERE question_id=? ORDER BY order_num, id",
            (rs, rn) -> {
                SurveyOption o = new SurveyOption();
                o.setId(rs.getInt("id"));
                o.setQuestionId(rs.getInt("question_id"));
                o.setOptionText(rs.getString("option_text"));
                o.setOptionScore(rs.getInt("option_score"));
                o.setOrderNum(rs.getInt("order_num"));
                Timestamp ca = rs.getTimestamp("created_at");
                if (ca != null) o.setCreatedAt(ca.toLocalDateTime());
                Timestamp ua = rs.getTimestamp("updated_at");
                if (ua != null) o.setUpdatedAt(ua.toLocalDateTime());
                return o;
            }, questionId);
    }

    public int insertOption(int questionId, String text, int score, int orderNum) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_option (question_id, option_text, option_score, order_num) VALUES (?,?,?,?)",
                Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, questionId);
            ps.setString(2, text);
            ps.setInt(3, score);
            ps.setInt(4, orderNum);
            return ps;
        }, kh);
        return kh.getKey().intValue();
    }

    public void updateOption(int id, String text, int score, int orderNum) {
        jdbc.update("UPDATE survey_option SET option_text=?, option_score=?, order_num=?, updated_at=NOW() WHERE id=?",
            text, score, orderNum, id);
    }

    public void deleteOption(int id) {
        jdbc.update("DELETE FROM survey_option WHERE id=?", id);
    }

    // ===== Submission =====

    public Integer findSubmissionIdByQnAndEmp(int questionnaireId, String employeeNo) {
        List<Integer> ids = jdbc.queryForList(
            "SELECT id FROM survey_submission WHERE questionnaire_id=? AND employee_no=? LIMIT 1",
            Integer.class, questionnaireId, employeeNo);
        return ids.isEmpty() ? null : ids.get(0);
    }

    public void updateSubmissionByQnAndEmp(int questionnaireId, String employeeNo, String employeeName, String answers) {
        jdbc.update(
            "UPDATE survey_submission SET employee_name=?, answers=?, submit_time=NOW() " +
            "WHERE questionnaire_id=? AND employee_no=?",
            employeeName, answers, questionnaireId, employeeNo);
    }

    public int insertSubmission(int questionnaireId, String employeeNo, String employeeName, String answers) {
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO survey_submission (questionnaire_id, employee_no, employee_name, answers, submit_time) VALUES (?,?,?,?,NOW())",
                Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, questionnaireId);
            ps.setString(2, employeeNo);
            ps.setString(3, employeeName);
            ps.setString(4, answers);
            return ps;
        }, kh);
        return kh.getKey().intValue();
    }

    public List<SurveySubmission> findSubmissionsByQuestionnaire(int questionnaireId) {
        return jdbc.query(
            "SELECT * FROM survey_submission WHERE questionnaire_id=? ORDER BY submit_time DESC",
            (rs, rn) -> {
                SurveySubmission s = new SurveySubmission();
                s.setId(rs.getInt("id"));
                s.setQuestionnaireId(rs.getInt("questionnaire_id"));
                s.setEmployeeNo(rs.getString("employee_no"));
                s.setEmployeeName(rs.getString("employee_name"));
                Timestamp st = rs.getTimestamp("submit_time");
                if (st != null) s.setSubmitTime(st.toLocalDateTime());
                s.setAnswers(rs.getString("answers"));
                return s;
            }, questionnaireId);
    }
}
