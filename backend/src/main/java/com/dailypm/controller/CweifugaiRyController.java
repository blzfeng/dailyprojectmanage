package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cweifugai-ry")
public class CweifugaiRyController {

    private final JdbcTemplate jpLakeJdbc;

    @Value("${app.cweifugai.id-column:employee_no}")
    private String idColumn;

    @Value("${app.cweifugai.name-column:employee_name}")
    private String nameColumn;

    @Value("${app.cweifugai.dept-column:}")
    private String deptColumn;

    @Value("${app.cweifugai.excluded-depts:}")
    private String excludedDeptsConfig;

    @Value("${app.cweifugai.gangwei-column:}")
    private String gangweiColumn;

    @Value("${app.cweifugai.excluded-gangweis:}")
    private String excludedGangweisConfig;

    private List<String> cachedTextColumns = null;

    public CweifugaiRyController(@Qualifier("jpLakeJdbcTemplate") JdbcTemplate jpLakeJdbc) {
        this.jpLakeJdbc = jpLakeJdbc;
    }

    private synchronized List<String> getTextColumns() {
        if (cachedTextColumns != null) return cachedTextColumns;
        try {
            cachedTextColumns = jpLakeJdbc.queryForList(
                "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS " +
                "WHERE TABLE_SCHEMA='jp_lake' AND TABLE_NAME='cweifugai_ry' " +
                "AND DATA_TYPE IN ('varchar','char','text','tinytext','mediumtext','longtext') " +
                "ORDER BY ORDINAL_POSITION",
                String.class);
        } catch (Exception e) {
            cachedTextColumns = new ArrayList<>();
        }
        return cachedTextColumns;
    }

    private String buildConcatExpr(List<String> cols) {
        if (cols.isEmpty()) return "''";
        return cols.stream()
            .map(c -> "IFNULL(`" + c + "`,'')")
            .collect(Collectors.joining(","));
    }

    /** 返回需要排除的部门列表，若未配置则返回空列表 */
    private List<String> getExcludedDepts() {
        if (deptColumn == null || deptColumn.isBlank()) return Collections.emptyList();
        if (excludedDeptsConfig == null || excludedDeptsConfig.isBlank()) return Collections.emptyList();
        return Arrays.stream(excludedDeptsConfig.split(","))
            .map(String::trim).filter(d -> !d.isEmpty())
            .collect(Collectors.toList());
    }

    /** 返回需要排除的岗位列表，若未配置则返回空列表 */
    private List<String> getExcludedGangweis() {
        if (gangweiColumn == null || gangweiColumn.isBlank()) return Collections.emptyList();
        if (excludedGangweisConfig == null || excludedGangweisConfig.isBlank()) return Collections.emptyList();
        return Arrays.stream(excludedGangweisConfig.split(","))
            .map(String::trim).filter(g -> !g.isEmpty())
            .collect(Collectors.toList());
    }

    /** 根据排除部门列表、排除岗位列表和可选的额外条件，拼接 WHERE 子句
     *  参数顺序：excludedDepts 占位符 → excludedGangweis 占位符 → extraCondition 占位符 */
    private String buildWhere(List<String> excludedDepts, List<String> excludedGangweis, String extraCondition) {
        List<String> conditions = new ArrayList<>();
        if (!excludedDepts.isEmpty()) {
            String ph = excludedDepts.stream().map(d -> "?").collect(Collectors.joining(","));
            conditions.add("`" + deptColumn + "` NOT IN (" + ph + ")");
            // 同时排除 NULL 和空字符串
            conditions.add("(`" + deptColumn + "` IS NOT NULL AND `" + deptColumn + "` != '')");
        }
        if (!excludedGangweis.isEmpty() && gangweiColumn != null && !gangweiColumn.isBlank()) {
            String ph = excludedGangweis.stream().map(g -> "?").collect(Collectors.joining(","));
            conditions.add("`" + gangweiColumn + "` NOT IN (" + ph + ")");
        }
        if (extraCondition != null && !extraCondition.isBlank()) {
            conditions.add(extraCondition);
        }
        return conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(defaultValue = "") String keyword) {
        try {
            int offset = (page - 1) * pageSize;
            List<String> excluded = getExcludedDepts();
            Integer total;
            List<Map<String, Object>> rows;

            List<String> excludedGangweis = getExcludedGangweis();

            if (keyword != null && !keyword.isBlank()) {
                List<String> textCols = getTextColumns();
                String concat = buildConcatExpr(textCols);
                String kw = "%" + keyword.trim() + "%";
                String where = buildWhere(excluded, excludedGangweis, "CONCAT_WS(' '," + concat + ") LIKE ?");

                List<Object> params = new ArrayList<>(excluded);
                params.addAll(excludedGangweis);
                params.add(kw);

                total = jpLakeJdbc.queryForObject(
                    "SELECT COUNT(*) FROM cweifugai_ry" + where,
                    Integer.class, params.toArray());

                List<Object> rowParams = new ArrayList<>(params);
                rowParams.add(pageSize);
                rowParams.add(offset);
                rows = jpLakeJdbc.queryForList(
                    "SELECT * FROM cweifugai_ry" + where + " LIMIT ? OFFSET ?",
                    rowParams.toArray());
            } else {
                String where = buildWhere(excluded, excludedGangweis, null);
                List<Object> params = new ArrayList<>(excluded);
                params.addAll(excludedGangweis);

                total = jpLakeJdbc.queryForObject(
                    "SELECT COUNT(*) FROM cweifugai_ry" + where,
                    Integer.class, params.toArray());

                List<Object> rowParams = new ArrayList<>(params);
                rowParams.add(pageSize);
                rowParams.add(offset);
                rows = jpLakeJdbc.queryForList(
                    "SELECT * FROM cweifugai_ry" + where + " LIMIT ? OFFSET ?",
                    rowParams.toArray());
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("rows", rows);
            result.put("meta", Map.of("total", total != null ? total : 0, "page", page, "pageSize", pageSize));
            result.put("idColumn", idColumn);
            result.put("nameColumn", nameColumn);
            result.put("gangweiColumn", gangweiColumn);
            return ResponseEntity.ok(ApiResponse.ok(result));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/all-ids")
    public ResponseEntity<ApiResponse> allIds(@RequestParam(defaultValue = "") String keyword) {
        try {
            List<String> excluded = getExcludedDepts();
            List<String> excludedGangweis = getExcludedGangweis();
            List<Object> ids;

            if (keyword != null && !keyword.isBlank()) {
                List<String> textCols = getTextColumns();
                String concat = buildConcatExpr(textCols);
                String kw = "%" + keyword.trim() + "%";
                String where = buildWhere(excluded, excludedGangweis, "CONCAT_WS(' '," + concat + ") LIKE ?");

                List<Object> params = new ArrayList<>(excluded);
                params.addAll(excludedGangweis);
                params.add(kw);
                ids = jpLakeJdbc.queryForList(
                    "SELECT `" + idColumn + "` FROM cweifugai_ry" + where,
                    Object.class, params.toArray());
            } else {
                String where = buildWhere(excluded, excludedGangweis, null);
                List<Object> params = new ArrayList<>(excluded);
                params.addAll(excludedGangweis);
                ids = jpLakeJdbc.queryForList(
                    "SELECT `" + idColumn + "` FROM cweifugai_ry" + where,
                    Object.class, params.toArray());
            }

            List<String> strIds = ids.stream()
                .filter(Objects::nonNull)
                .map(Object::toString)
                .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.ok(strIds));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }
}