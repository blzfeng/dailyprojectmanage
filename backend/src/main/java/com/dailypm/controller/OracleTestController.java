package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/oracle")
public class OracleTestController {

    private final JdbcTemplate oracleJdbcTemplate;

    public OracleTestController(@Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
    }

    @GetMapping("/test")
    public ResponseEntity<ApiResponse> testConnection() {
        try {
            String result = oracleJdbcTemplate.queryForObject(
                "SELECT 'connected' FROM DUAL", String.class
            );
            Map<String, Object> info = new LinkedHashMap<>();
            info.put("status", "connected");
            info.put("database", "Oracle @ 172.16.5.114:1521/mesprd");
            info.put("user", "MESDEMO");
            return ResponseEntity.ok(ApiResponse.ok(info, "Oracle 连接成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("Oracle 连接失败: " + e.getMessage()));
        }
    }

    @GetMapping("/cduogongndc")
    public ResponseEntity<ApiResponse> queryCduogongndc() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT * FROM MESDEMO.CDUOGONGNDC WHERE ROWNUM <= 2"
            );
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("tableName", "MESDEMO.CDUOGONGNDC");
            result.put("rowCount", rows.size());
            result.put("data", rows);
            return ResponseEntity.ok(ApiResponse.ok(result, "查询成功，显示前2条数据"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("查询 CDUOGONGNDC 失败: " + e.getMessage()));
        }
    }

    /** 查 CSKA_F 全部列定义 */
    @GetMapping("/cska-f/all-columns")
    public ResponseEntity<ApiResponse> getCskaFAllColumns() {
        try {
            List<Map<String, Object>> cols = oracleJdbcTemplate.queryForList(
                "SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, NULLABLE " +
                "FROM ALL_TAB_COLUMNS WHERE OWNER='MESDATA' AND TABLE_NAME='CSKA_F' " +
                "ORDER BY COLUMN_ID"
            );
            return ResponseEntity.ok(ApiResponse.ok(cols, "CSKA_F 全部字段"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 查 1021/1126 带时区转换的原始数据，确认是否有 2026-06-03 CST 数据 */
    @GetMapping("/cska-f/check-date")
    public ResponseEntity<ApiResponse> checkCskaFDate() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT ka.CSKA003 课室, ka.CSKA002 订单号, ka.CSKA004 是否正常, " +
                "TO_CHAR(ka.CSKACRTDT, 'YYYY-MM-DD HH24:MI:SS') UTC时间, " +
                "TO_CHAR(ka.CSKACRTDT + INTERVAL '8' HOUR, 'YYYY-MM-DD HH24:MI:SS') CST北京时间, " +
                "TO_CHAR(TRUNC(ka.CSKACRTDT + INTERVAL '8' HOUR), 'YYYY-MM-DD') CST日期 " +
                "FROM MESDATA.CSKA_F ka " +
                "WHERE ka.CSKA003 IN ('1021','1126') " +
                "AND TRUNC(ka.CSKACRTDT + INTERVAL '8' HOUR) >= TO_DATE('2026-06-02','YYYY-MM-DD') " +
                "ORDER BY ka.CSKACRTDT DESC"
            );
            return ResponseEntity.ok(ApiResponse.ok(rows, "1021/1126 近期数据（UTC vs CST对比）"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 查所有 MD% 订单的课室编号分布，找出木门分厂真实的 CSKA003 值 */
    @GetMapping("/cska-f/md-rooms")
    public ResponseEntity<ApiResponse> getMdRooms() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT ka.CSKA003 课室编号, COUNT(*) 记录数, " +
                "MAX(TO_CHAR(ka.CSKACRTDT + INTERVAL '8' HOUR,'YYYY-MM-DD')) 最新日期 " +
                "FROM MESDATA.CSKA_F ka " +
                "WHERE ka.CSKA002 LIKE 'MD%' " +
                "GROUP BY ka.CSKA003 ORDER BY 记录数 DESC"
            );
            return ResponseEntity.ok(ApiResponse.ok(rows, "MD%订单课室分布"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 查 1126 全部数据（不限日期），看真实订单前缀 */
    @GetMapping("/cska-f/room-1126")
    public ResponseEntity<ApiResponse> getRoom1126() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT ka.CSKA003 课室, ka.CSKA002 订单号, " +
                "SUBSTR(ka.CSKA002, 1, 3) 订单前缀, " +
                "TO_CHAR(ka.CSKACRTDT + INTERVAL '8' HOUR,'YYYY-MM-DD') CST日期, " +
                "ka.CSKA004 是否正常 " +
                "FROM MESDATA.CSKA_F ka " +
                "WHERE ka.CSKA003 = '1126' " +
                "ORDER BY ka.CSKACRTDT DESC FETCH FIRST 20 ROWS ONLY"
            );
            return ResponseEntity.ok(ApiResponse.ok(rows, "1126课室原始数据"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 查 CSKA_F 所有日期类字段 */
    @GetMapping("/cska-f/date-columns")
    public ResponseEntity<ApiResponse> getCskaFDateColumns() {
        try {
            List<Map<String, Object>> cols = oracleJdbcTemplate.queryForList(
                "SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH " +
                "FROM ALL_TAB_COLUMNS WHERE OWNER='MESDATA' AND TABLE_NAME='CSKA_F' " +
                "AND DATA_TYPE IN ('DATE','TIMESTAMP','TIMESTAMP(6)') ORDER BY COLUMN_ID"
            );
            return ResponseEntity.ok(ApiResponse.ok(cols, "CSKA_F 日期字段"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 查 1021/1126 最近5条原始记录，显示所有日期字段值 */
    @GetMapping("/cska-f/sample-dates")
    public ResponseEntity<ApiResponse> getCskaFSampleDates() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT ka.CSKADOCNO, ka.CSKA003 课室, ka.CSKA002 订单号, ka.CSKA004 是否正常, " +
                "ka.CSKACRTDT 创建时间, " +
                "TO_CHAR(ka.CSKACRTDT,'YYYY-MM-DD') 创建日期 " +
                "FROM MESDATA.CSKA_F ka " +
                "WHERE ka.CSKA003 IN ('1021','1126') AND ROWNUM <= 10 " +
                "ORDER BY ka.CSKACRTDT DESC"
            );
            return ResponseEntity.ok(ApiResponse.ok(rows, "1021/1126 样本（最新10条）"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/yzad-f/columns")
    public ResponseEntity<ApiResponse> getYzadFColumns() {
        try {
            List<Map<String, Object>> cols = oracleJdbcTemplate.queryForList(
                "SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, NULLABLE " +
                "FROM ALL_TAB_COLUMNS WHERE OWNER='MESDATA' AND TABLE_NAME='YZAD_F' " +
                "ORDER BY COLUMN_ID"
            );
            return ResponseEntity.ok(ApiResponse.ok(cols, "字段查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }

    @GetMapping("/yzad-f/sample")
    public ResponseEntity<ApiResponse> getYzadFSample() {
        try {
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(
                "SELECT * FROM MESDATA.YZAD_F WHERE ROWNUM <= 3"
            );
            return ResponseEntity.ok(ApiResponse.ok(rows, "样本数据"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }
}
