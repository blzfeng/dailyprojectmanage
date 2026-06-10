package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.DeptRepairService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dept-repair")
public class DeptRepairController {

    private final DeptRepairService deptRepairService;

    public DeptRepairController(DeptRepairService deptRepairService) {
        this.deptRepairService = deptRepairService;
    }

    // 语句1：查询部门返修信息
    @GetMapping("/repair-info")
    public ResponseEntity<ApiResponse> getRepairInfo(@RequestParam String deptCode) {
        try {
            List<Map<String, Object>> data = deptRepairService.queryRepairInfo(deptCode);
            return ResponseEntity.ok(ApiResponse.ok(data, "部门返修信息查询成功，共 " + data.size() + " 条"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("部门返修信息查询失败: " + e.getMessage()));
        }
    }

    // 语句2：查询工序报工人信息
    @GetMapping("/worker-info")
    public ResponseEntity<ApiResponse> getWorkerInfo(@RequestParam String deptCode) {
        try {
            List<Map<String, Object>> data = deptRepairService.queryWorkerInfo(deptCode);
            return ResponseEntity.ok(ApiResponse.ok(data, "工序报工人信息查询成功，共 " + data.size() + " 条"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("工序报工人信息查询失败: " + e.getMessage()));
        }
    }

    // 诊断接口：分步检查 worker-info 返回空的原因
    @GetMapping("/diagnose")
    public ResponseEntity<ApiResponse> diagnose(@RequestParam String deptCode) {
        try {
            Map<String, Object> result = deptRepairService.diagnoseWorkerInfo(deptCode);
            return ResponseEntity.ok(ApiResponse.ok(result, "诊断完成"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("诊断失败: " + e.getMessage()));
        }
    }

    // 总方法：汇总统计（总条数、空描述条数、自互检拦截率、各工序前2报工人）
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse> getSummary(@RequestParam String deptCode) {
        try {
            Map<String, Object> summary = deptRepairService.getRepairSummary(deptCode);
            return ResponseEntity.ok(ApiResponse.ok(summary, "返修汇总查询成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.fail("返修汇总查询失败: " + e.getMessage()));
        }
    }
}