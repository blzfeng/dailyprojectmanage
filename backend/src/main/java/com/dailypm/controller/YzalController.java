package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mes")
public class YzalController {

    private final JdbcTemplate oracleJdbcTemplate;

    public YzalController(@Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
    }

    /**
     * 根据 YPEG017 前缀查询 YZAL001、YZAL002
     * 参数 ypeg017Prefix：传入前缀，查询时自动追加 %（如传入 M26060629-1 则匹配 M26060629-1%）
     */
    @GetMapping("/yzal")
    public ResponseEntity<ApiResponse> queryYzal(
            @RequestParam(name = "ypeg017Prefix") String ypeg017Prefix) {
        if (ypeg017Prefix == null || ypeg017Prefix.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.fail("参数 ypeg017Prefix 不能为空"));
        }
        try {
            String sql =
                "SELECT YZAL001, YZAL002 " +
                "FROM MESDATA.YZAL_F " +
                "LEFT JOIN MESDATA.YPEA_F ON YPEA001 = YZAL001 " +
                "LEFT JOIN MESDATA.YPEG_F ON YPEG001 = YPEADOCNO " +
                "WHERE YPEG017 LIKE ?";

            String likePattern = ypeg017Prefix + "%";
            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, likePattern);
            return ResponseEntity.ok(ApiResponse.ok(rows, "查询成功，共 " + rows.size() + " 条"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("查询失败: " + e.getMessage()));
        }
    }
}