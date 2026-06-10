package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.QualityCheckService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quality-check")
public class QualityCheckController {

    private final QualityCheckService qualityCheckService;

    public QualityCheckController(QualityCheckService qualityCheckService) {
        this.qualityCheckService = qualityCheckService;
    }

    // 查询检查套数
    @GetMapping("/check-count")
    public ResponseEntity<ApiResponse> getCheckCount(
            @RequestParam(defaultValue = "1112") String ymca013) {
        try {
            long count = qualityCheckService.getCheckCount(ymca013);
            return ResponseEntity.ok(ApiResponse.ok(count, "检查套数查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("检查套数查询失败: " + e.getMessage()));
        }
    }

    // 查询不良套数
    @GetMapping("/defect-count")
    public ResponseEntity<ApiResponse> getDefectCount(
            @RequestParam(defaultValue = "1112") String ymca013) {
        try {
            long count = qualityCheckService.getDefectCount(ymca013);
            return ResponseEntity.ok(ApiResponse.ok(count, "不良套数查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("不良套数查询失败: " + e.getMessage()));
        }
    }

    // 查询前三不良因素
    @GetMapping("/defect-factors")
    public ResponseEntity<ApiResponse> getDefectFactors(
            @RequestParam(defaultValue = "1112") String ymca013) {
        try {
            var factors = qualityCheckService.getTopDefectFactors(ymca013);
            return ResponseEntity.ok(ApiResponse.ok(factors, "不良因素查询成功，返回前三项"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("不良因素查询失败: " + e.getMessage()));
        }
    }

    // 汇总接口：返回全部指标（检查套数、不良套数、合格率、不良因素）
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse> getSummary(
            @RequestParam(defaultValue = "1112") String ymca013) {
        try {
            Map<String, Object> summary = qualityCheckService.getQualitySummary(ymca013);
            return ResponseEntity.ok(ApiResponse.ok(summary, "质量汇总查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("质量汇总查询失败: " + e.getMessage()));
        }
    }

    // 按工序/不良类型汇总：传入课室编号 + 起始时间，查询该时间起2小时内数据
    @GetMapping("/yzad-summary")
    public ResponseEntity<ApiResponse> getYzadSummary(
            @RequestParam String ymca013,
            @RequestParam String ymdb002) {
        try {
            List<Map<String, Object>> data = qualityCheckService.getYzadSummary(ymca013, ymdb002);
            return ResponseEntity.ok(ApiResponse.ok(data, "查询成功，共 " + data.size() + " 条记录"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("yzad汇总查询失败: " + e.getMessage()));
        }
    }
}
