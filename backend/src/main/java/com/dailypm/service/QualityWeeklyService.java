package com.dailypm.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class QualityWeeklyService {

    private final com.dailypm.repository.QualityWeeklyRepository repository;

    public QualityWeeklyService(com.dailypm.repository.QualityWeeklyRepository repository) {
        this.repository = repository;
    }

    /** Get all pages (summary only, no row data) */
    public List<Map<String, Object>> getAll() {
        return repository.findAllPageConfigs();
    }

    /** Get a specific page with full data */
    public Map<String, Object> getByPageKey(String pageKey) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");

        String headersJson = (String) config.get("column_headers");
        String columnsJson = (String) config.get("column_names");
        @SuppressWarnings("unchecked")
        List<String> headers = parseJsonArray(headersJson);
        @SuppressWarnings("unchecked")
        List<String> columns = parseJsonArray(columnsJson);

        List<Map<String, Object>> rows = repository.findTableRows(tableName);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("pageKey", config.get("page_key"));
        result.put("sheetName", config.get("sheet_name"));
        result.put("tableName", tableName);
        result.put("headers", headers);
        result.put("columns", columns);
        result.put("rows", rows);
        result.put("updatedAt", config.get("updated_at"));
        return result;
    }

    /** Update a single cell value */
    public void updateCell(String pageKey, int rowId, String column, String value) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        repository.updateCell(tableName, rowId, column, value);
    }

    /** Add a new row to the page's table */
    public Map<String, Object> addRow(String pageKey, Map<String, String> values) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        String columnsJson = (String) config.get("column_names");
        List<String> columns = parseJsonArray(columnsJson);
        int newId = repository.insertRow(tableName, columns, values);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", newId);
        return result;
    }

    /** Delete a row from the page's table */
    public void deleteRow(String pageKey, int rowId) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        repository.deleteRow(tableName, rowId);
    }

    /** Update a column header label */
    public void updateHeader(String pageKey, int colIndex, String newLabel) {
        repository.updateColumnHeader(pageKey, colIndex, newLabel);
    }

    /** Add a new column at the given position */
    public Map<String, Object> addColumn(String pageKey, int afterColIndex, String label) {
        return repository.addColumn(pageKey, afterColIndex, label);
    }

    /** Delete a column by index */
    public void deleteColumn(String pageKey, int colIndex) {
        repository.deleteColumn(pageKey, colIndex);
    }

    @SuppressWarnings("unchecked")
    private List<String> parseJsonArray(String json) {
        if (json == null || json.isEmpty()) return List.of();
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().readValue(json, List.class);
        } catch (Exception e) {
            return List.of();
        }
    }
}
