package com.dailypm.repository;

import jakarta.annotation.PostConstruct;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Set;

@Repository
public class SyStaffRosterRepository {

    private final JdbcTemplate jdbc;

    public SyStaffRosterRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostConstruct
    public void initTable() {
        try {
            jdbc.execute(
                "CREATE TABLE IF NOT EXISTS sy_staff_roster (" +
                "`id` INT AUTO_INCREMENT PRIMARY KEY," +
                "`seq_no` INT," +
                "`category` VARCHAR(50)," +
                "`name` VARCHAR(100)," +
                "`employee_no` VARCHAR(50)," +
                "`dept` VARCHAR(100)," +
                "`section_name` VARCHAR(100)," +
                "`position` VARCHAR(100)," +
                "`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP," +
                "`updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            );
        } catch (Exception e) {
            System.err.println("[SyStaffRosterRepository] 建表失败: " + e.getMessage());
        }
    }

    private static final Set<String> ALLOWED_FIELDS = Set.of(
        "seq_no", "category", "name", "employee_no", "dept", "section_name", "position"
    );

    public List<Map<String, Object>> findAll() {
        return jdbc.queryForList(
            "SELECT * FROM sy_staff_roster ORDER BY seq_no, id"
        );
    }

    public void deleteAll() {
        jdbc.execute("DELETE FROM sy_staff_roster");
    }

    public void insert(Map<String, Object> rec) {
        jdbc.update(
            "INSERT INTO sy_staff_roster (`seq_no`,`category`,`name`,`employee_no`,`dept`,`section_name`,`position`) " +
            "VALUES (?,?,?,?,?,?,?)",
            rec.get("seq_no"), rec.get("category"), rec.get("name"),
            rec.get("employee_no"), rec.get("dept"), rec.get("section_name"), rec.get("position")
        );
    }

    public List<Map<String, Object>> pickerQueryList(String keyword, int pageSize, int offset) {
        if (keyword == null || keyword.isBlank()) {
            return jdbc.queryForList(
                "SELECT employee_no, `name`, dept, section_name, position FROM sy_staff_roster " +
                "WHERE employee_no IS NOT NULL ORDER BY seq_no, id LIMIT ? OFFSET ?",
                pageSize, offset);
        }
        String like = "%" + keyword.trim() + "%";
        return jdbc.queryForList(
            "SELECT employee_no, `name`, dept, section_name, position FROM sy_staff_roster " +
            "WHERE employee_no IS NOT NULL AND (employee_no LIKE ? OR `name` LIKE ? OR dept LIKE ? OR section_name LIKE ?) " +
            "ORDER BY seq_no, id LIMIT ? OFFSET ?",
            like, like, like, like, pageSize, offset);
    }

    public int pickerQueryCount(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return jdbc.queryForObject("SELECT COUNT(*) FROM sy_staff_roster WHERE employee_no IS NOT NULL", Integer.class);
        }
        String like = "%" + keyword.trim() + "%";
        return jdbc.queryForObject(
            "SELECT COUNT(*) FROM sy_staff_roster WHERE employee_no IS NOT NULL " +
            "AND (employee_no LIKE ? OR `name` LIKE ? OR dept LIKE ? OR section_name LIKE ?)",
            Integer.class, like, like, like, like);
    }

    public List<String> pickerAllIds(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return jdbc.queryForList(
                "SELECT employee_no FROM sy_staff_roster WHERE employee_no IS NOT NULL ORDER BY seq_no, id",
                String.class);
        }
        String like = "%" + keyword.trim() + "%";
        return jdbc.queryForList(
            "SELECT employee_no FROM sy_staff_roster WHERE employee_no IS NOT NULL " +
            "AND (employee_no LIKE ? OR `name` LIKE ? OR dept LIKE ? OR section_name LIKE ?) ORDER BY seq_no, id",
            String.class, like, like, like, like);
    }

    public List<Map<String, Object>> findAllDistinctSections() {
        return jdbc.queryForList(
            "SELECT DISTINCT dept, section_name FROM sy_staff_roster " +
            "WHERE dept IS NOT NULL AND section_name IS NOT NULL " +
            "ORDER BY dept, section_name"
        );
    }

    public List<String> findEmployeeNosBySection(String dept, String sectionName) {
        return jdbc.queryForList(
            "SELECT employee_no FROM sy_staff_roster " +
            "WHERE dept = ? AND section_name = ? AND employee_no IS NOT NULL",
            String.class, dept, sectionName
        );
    }

    public String lookupNameByEmployeeNo(String employeeNo) {
        try {
            List<String> names = jdbc.queryForList(
                "SELECT `name` FROM sy_staff_roster WHERE employee_no = ? LIMIT 1",
                String.class, employeeNo);
            return names.isEmpty() ? null : names.get(0);
        } catch (Exception e) {
            return null;
        }
    }

    public void updateField(int id, String fieldName, String value) {
        if (!ALLOWED_FIELDS.contains(fieldName)) {
            throw new IllegalArgumentException("不允许更新的字段: " + fieldName);
        }
        Object dbValue = (value == null || value.isBlank()) ? null : value.trim();
        jdbc.update(
            "UPDATE sy_staff_roster SET `" + fieldName + "` = ?, updated_at = NOW() WHERE id = ?",
            dbValue, id
        );
    }
}
