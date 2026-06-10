package com.dailypm.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Statement;
import java.util.*;
import java.util.stream.Collectors;

@Repository
public class QualityWeeklyRepository {

    private final JdbcTemplate jdbc;

    public QualityWeeklyRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Get page config: table_name, sheet_name, column_headers, column_names */
    public Map<String, Object> findPageConfig(String pageKey) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT page_key, table_name, sheet_name, column_headers, column_names, " +
            "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at " +
            "FROM quality_page_config WHERE page_key = ?", pageKey);
        if (list.isEmpty()) {
            throw new RuntimeException("Page not found: " + pageKey);
        }
        return list.get(0);
    }

    /** Get all rows from a specific table */
    public List<Map<String, Object>> findTableRows(String tableName) {
        return jdbc.queryForList("SELECT * FROM `" + tableName + "` ORDER BY id");
    }

    /** Update a single cell */
    public void updateCell(String tableName, int rowId, String column, String value) {
        jdbc.update("UPDATE `" + tableName + "` SET `" + column + "` = ? WHERE id = ?", value, rowId);
    }

    /** List all page configs */
    public List<Map<String, Object>> findAllPageConfigs() {
        return jdbc.queryForList(
            "SELECT page_key, table_name, sheet_name, column_headers, column_names, " +
            "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at " +
            "FROM quality_page_config ORDER BY id");
    }

    /** Insert a new row into a table, return the generated id */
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

    /** Delete a row by id */
    public void deleteRow(String tableName, int rowId) {
        jdbc.update("DELETE FROM `" + tableName + "` WHERE id = ?", rowId);
    }

    /** Update a single column header label in quality_page_config */
    public void updateColumnHeader(String pageKey, int colIndex, String newLabel) {
        String headersJson = jdbc.queryForObject(
            "SELECT column_headers FROM quality_page_config WHERE page_key = ?",
            String.class, pageKey);
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                new com.fasterxml.jackson.databind.ObjectMapper();
            List<String> headers = mapper.readValue(headersJson,
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {});
            if (colIndex >= 0 && colIndex < headers.size()) {
                headers.set(colIndex, newLabel);
            }
            String newJson = mapper.writeValueAsString(headers);
            jdbc.update("UPDATE quality_page_config SET column_headers = ? WHERE page_key = ?",
                newJson, pageKey);
        } catch (Exception e) {
            throw new RuntimeException("Failed to update header: " + e.getMessage(), e);
        }
    }

    /** Add a new column to a page's table at the given position */
    public Map<String, Object> addColumn(String pageKey, int afterColIndex, String label) {
        Map<String, Object> config = findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                new com.fasterxml.jackson.databind.ObjectMapper();
            List<String> headers = new ArrayList<>(mapper.readValue(
                (String) config.get("column_headers"),
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));
            List<String> columns = new ArrayList<>(mapper.readValue(
                (String) config.get("column_names"),
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));

            String newColName = "col" + System.currentTimeMillis() + (int)(Math.random() * 999);
            int insertIdx = Math.min(Math.max(afterColIndex + 1, 0), columns.size());
            String afterColName = (afterColIndex >= 0 && afterColIndex < columns.size())
                ? columns.get(afterColIndex) : null;

            String alterSql = "ALTER TABLE `" + tableName + "` ADD COLUMN `" + newColName + "` TEXT NULL";
            if (afterColName != null) alterSql += " AFTER `" + afterColName + "`";
            jdbc.execute(alterSql);

            columns.add(insertIdx, newColName);
            headers.add(insertIdx, label);

            jdbc.update(
                "UPDATE quality_page_config SET column_names = ?, column_headers = ? WHERE page_key = ?",
                mapper.writeValueAsString(columns), mapper.writeValueAsString(headers), pageKey);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("colName", newColName);
            result.put("colIndex", insertIdx);
            result.put("label", label);
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to add column: " + e.getMessage(), e);
        }
    }

    /** Delete a column from a page's table by column index */
    public void deleteColumn(String pageKey, int colIndex) {
        Map<String, Object> config = findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                new com.fasterxml.jackson.databind.ObjectMapper();
            List<String> headers = new ArrayList<>(mapper.readValue(
                (String) config.get("column_headers"),
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));
            List<String> columns = new ArrayList<>(mapper.readValue(
                (String) config.get("column_names"),
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}));

            if (colIndex < 0 || colIndex >= columns.size()) {
                throw new RuntimeException("Column index out of range: " + colIndex);
            }
            String colName = columns.get(colIndex);

            jdbc.execute("ALTER TABLE `" + tableName + "` DROP COLUMN `" + colName + "`");

            columns.remove(colIndex);
            headers.remove(colIndex);

            jdbc.update(
                "UPDATE quality_page_config SET column_names = ?, column_headers = ? WHERE page_key = ?",
                mapper.writeValueAsString(columns), mapper.writeValueAsString(headers), pageKey);
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete column: " + e.getMessage(), e);
        }
    }
}
