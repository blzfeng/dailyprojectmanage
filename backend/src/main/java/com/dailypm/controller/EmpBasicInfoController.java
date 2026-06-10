package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/emp-basic")
public class EmpBasicInfoController {

    private final JdbcTemplate oracleJdbcTemplate;

    public EmpBasicInfoController(@Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "50") int pageSize,
            @RequestParam(defaultValue = "") String keyword) {
        try {
            int offset = (page - 1) * pageSize;
            String whereSql = "";
            List<Object> params = new ArrayList<>();

            // 过滤掉姓名与员工编号相同的无效数据
            String baseWhere = " WHERE YZAD003 != YZAD001";
            if (!keyword.isBlank()) {
                whereSql = baseWhere + " AND (YZAD001 LIKE ? OR YZAD003 LIKE ? OR YZAD009 LIKE ?)";
                String kw = "%" + keyword + "%";
                params.add(kw); params.add(kw); params.add(kw);
            } else {
                whereSql = baseWhere;
            }

            String countSql = "SELECT COUNT(*) FROM MESDATA.YZAD_F" + whereSql;
            int total = oracleJdbcTemplate.queryForObject(countSql, Integer.class, params.toArray());

            String dataSql = "SELECT * FROM (" +
                    "SELECT t.*, ROWNUM RN FROM (" +
                    "SELECT YZAD001, YZAD003, YZAD009, YZADSTUS, YZADSITE, YZADENT," +
                    " YZADCRTID, YZADCRTDP, YZADCRTDT, YZADOWNID, YZADOWNDP, YZADMODID, YZADMODDT" +
                    " FROM MESDATA.YZAD_F" + whereSql +
                    " ORDER BY YZAD001" +
                    ") t WHERE ROWNUM <= ?" +
                    ") WHERE RN > ?";

            List<Object> dataParams = new ArrayList<>(params);
            dataParams.add(offset + pageSize);
            dataParams.add(offset);

            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(dataSql, dataParams.toArray());

            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("total", total);
            meta.put("page", page);
            meta.put("pageSize", pageSize);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("rows", rows);
            result.put("meta", meta);

            return ResponseEntity.ok(ApiResponse.ok(result, "查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }

    @GetMapping("/all-ids")
    public ResponseEntity<ApiResponse> allIds(@RequestParam(defaultValue = "") String keyword) {
        try {
            String baseWhere = " WHERE YZAD003 != YZAD001";
            String whereSql;
            List<Object> params = new ArrayList<>();
            if (!keyword.isBlank()) {
                whereSql = baseWhere + " AND (YZAD001 LIKE ? OR YZAD003 LIKE ? OR YZAD009 LIKE ?)";
                String kw = "%" + keyword + "%";
                params.add(kw); params.add(kw); params.add(kw);
            } else {
                whereSql = baseWhere;
            }
            String sql = "SELECT YZAD001 FROM MESDATA.YZAD_F" + whereSql + " ORDER BY YZAD001";
            List<String> ids = oracleJdbcTemplate.queryForList(sql, String.class, params.toArray());
            return ResponseEntity.ok(ApiResponse.ok(ids, "查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }

    @PostMapping("/names-by-ids")
    public ResponseEntity<ApiResponse> namesByIds(@RequestBody Map<String, Object> body) {
        try {
            @SuppressWarnings("unchecked")
            List<String> ids = (List<String>) body.get("ids");
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.ok(new LinkedHashMap<>(), "查询成功"));
            }
            String placeholders = String.join(",", java.util.Collections.nCopies(ids.size(), "?"));
            String sql = "SELECT YZAD001, YZAD003 FROM MESDATA.YZAD_F WHERE YZAD001 IN (" + placeholders + ")";
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, ids.toArray());
            Map<String, String> result = new LinkedHashMap<>();
            for (Map<String, Object> row : rows) {
                String empNo = String.valueOf(row.get("YZAD001"));
                String name = String.valueOf(row.get("YZAD003"));
                result.put(empNo, name);
            }
            return ResponseEntity.ok(ApiResponse.ok(result, "查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }
}
