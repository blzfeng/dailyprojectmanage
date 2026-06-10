package com.dailypm.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Statement;
import java.util.*;
import java.util.stream.Collectors;

@Repository
public class WeekDataPageRepository {

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper = new ObjectMapper();

    public WeekDataPageRepository(@Qualifier("jdbcTemplate") JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findAllPageConfigs() {
        return jdbc.queryForList(
            "SELECT page_key, table_name, sheet_name, column_headers, column_names, sub_headers, " +
            "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at " +
            "FROM report_page_config ORDER BY id");
    }

    public Map<String, Object> findPageConfig(String pageKey) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT page_key, table_name, sheet_name, column_headers, column_names, sub_headers, " +
            "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at " +
            "FROM report_page_config WHERE page_key = ?", pageKey);
        if (list.isEmpty()) {
            throw new RuntimeException("Page not found: " + pageKey);
        }
        return list.get(0);
    }

    public List<Map<String, Object>> findTableRows(String tableName) {
        return jdbc.queryForList("SELECT * FROM `" + tableName + "` ORDER BY id");
    }

    public void updateCell(String tableName, int rowId, String column, String value) {
        jdbc.update("UPDATE `" + tableName + "` SET `" + column + "` = ? WHERE id = ?", value, rowId);
    }

    public int insertRow(String tableName, List<String> columns, Map<String, String> values) {
        List<String> cols = columns.stream()
            .filter(c -> !"id".equals(c) && !"updated_at".equals(c))
            .collect(Collectors.toList());
        if (cols.isEmpty()) return 0;

        List<String> vals = cols.stream()
            .map(c -> values.getOrDefault(c, ""))
            .collect(Collectors.toList());

        String sql = "INSERT INTO `" + tableName + "` (" +
            cols.stream().map(c -> "`" + c + "`").collect(Collectors.joining(", ")) +
            ") VALUES (" +
            String.join(", ", Collections.nCopies(cols.size(), "?")) + ")";

        GeneratedKeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(conn -> {
            var ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            for (int i = 0; i < vals.size(); i++) {
                ps.setString(i + 1, vals.get(i));
            }
            return ps;
        }, keyHolder);

        return keyHolder.getKey() != null ? keyHolder.getKey().intValue() : 0;
    }

    public void deleteRow(String tableName, int rowId) {
        jdbc.update("DELETE FROM `" + tableName + "` WHERE id = ?", rowId);
    }
}