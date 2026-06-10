package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.SalaryService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {

    private final SalaryService service;

    public SalaryController(SalaryService service) {
        this.service = service;
    }

    @GetMapping("/records")
    public ResponseEntity<ApiResponse> getAll() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getAll()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/records")
    public ResponseEntity<ApiResponse> add(@RequestBody Map<String, Object> body) {
        try {
            service.add(body);
            return ResponseEntity.ok(ApiResponse.ok(null, "新增成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PatchMapping("/records/{id}")
    public ResponseEntity<ApiResponse> updateField(@PathVariable int id,
                                                    @RequestBody Map<String, Object> body) {
        try {
            String field = (String) body.get("field");
            String value = body.get("value") != null ? body.get("value").toString() : null;
            service.updateField(id, field, value);
            return ResponseEntity.ok(ApiResponse.ok(null, "更新成功"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 下载导入模版 */
    @GetMapping("/template")
    public void downloadTemplate(HttpServletResponse response) throws Exception {
        byte[] data = service.generateTemplate();
        String filename = URLEncoder.encode("月薪资核算_导入模版.xlsx", StandardCharsets.UTF_8);
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition", "attachment; filename*=UTF-8''" + filename);
        response.setContentLength(data.length);
        response.getOutputStream().write(data);
    }

    /** 导入 Excel */
    @PostMapping("/import")
    public ResponseEntity<ApiResponse> importExcel(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("文件不能为空"));
            }
            String fname = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
            if (!fname.endsWith(".xlsx") && !fname.endsWith(".xls")) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("仅支持 .xlsx 或 .xls 格式"));
            }
            int count = service.importExcel(file);
            return ResponseEntity.ok(ApiResponse.ok(null, "导入成功，共插入 " + count + " 行数据"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("导入失败: " + e.getMessage()));
        }
    }
}