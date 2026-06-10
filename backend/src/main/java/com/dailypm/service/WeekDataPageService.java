package com.dailypm.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.dailypm.repository.WeekDataPageRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class WeekDataPageService {

    private final WeekDataPageRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();

    public WeekDataPageService(WeekDataPageRepository repository) {
        this.repository = repository;
    }

    public List<Map<String, Object>> getAll() {
        return repository.findAllPageConfigs();
    }

    public Map<String, Object> getByPageKey(String pageKey) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");

        List<String> headers = parseJsonArray((String) config.get("column_headers"));
        List<String> columns = parseJsonArray((String) config.get("column_names"));
        List<String> subHeaders = parseJsonArray((String) config.get("sub_headers"));

        List<Map<String, Object>> rows = repository.findTableRows(tableName);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("pageKey", config.get("page_key"));
        result.put("sheetName", config.get("sheet_name"));
        result.put("tableName", tableName);
        result.put("headers", headers);
        result.put("columns", columns);
        result.put("subHeaders", subHeaders);
        result.put("rows", rows);
        result.put("updatedAt", config.get("updated_at"));
        return result;
    }

    public void updateCell(String pageKey, int rowId, String column, String value) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        repository.updateCell(tableName, rowId, column, value);
    }

    public Map<String, Object> addRow(String pageKey) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        List<String> columns = parseJsonArray((String) config.get("column_names"));
        int newId = repository.insertRow(tableName, columns, new HashMap<>());
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", newId);
        return result;
    }

    public void deleteRow(String pageKey, int rowId) {
        Map<String, Object> config = repository.findPageConfig(pageKey);
        String tableName = (String) config.get("table_name");
        repository.deleteRow(tableName, rowId);
    }

    @SuppressWarnings("unchecked")
    private List<String> parseJsonArray(String json) {
        if (json == null || json.isEmpty()) return new ArrayList<>();
        try {
            return mapper.readValue(json, List.class);
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
}