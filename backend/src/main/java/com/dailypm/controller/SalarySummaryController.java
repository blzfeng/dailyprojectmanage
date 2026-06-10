package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.SalarySummaryService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/salary-summary")
public class SalarySummaryController {

    private final SalarySummaryService service;

    public SalarySummaryController(SalarySummaryService service) {
        this.service = service;
    }

    @GetMapping("/{sheet}")
    public ResponseEntity<ApiResponse> getSheet(@PathVariable String sheet,
                                                 @RequestParam(defaultValue = "1") int page,
                                                 @RequestParam(defaultValue = "200") int size) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getSheet(sheet, page, size)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PatchMapping("/{sheet}/{id}")
    public ResponseEntity<ApiResponse> updateCell(@PathVariable String sheet,
                                                   @PathVariable int id,
                                                   @RequestBody Map<String, Object> body) {
        try {
            String field = (String) body.get("field");
            Object value = body.get("value");
            service.updateCell(sheet, id, field, value);
            return ResponseEntity.ok(ApiResponse.ok(null, "更新成功"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/{sheet}/template")
    public ResponseEntity<byte[]> downloadTemplate(@PathVariable String sheet) {
        try {
            byte[] bytes = service.generateTemplate(sheet);
            String filename = URLEncoder.encode("薪资汇总表_" + sheet + "_导入模版.xlsx", StandardCharsets.UTF_8);
            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + filename)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/{sheet}/import")
    public ResponseEntity<ApiResponse> importExcel(@PathVariable String sheet,
                                                    @RequestParam("file") MultipartFile file) {
        try {
            int count = service.importExcel(sheet, file);
            return ResponseEntity.ok(ApiResponse.ok(count, "导入成功，共插入 " + count + " 行"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("导入失败: " + e.getMessage()));
        }
    }
}
