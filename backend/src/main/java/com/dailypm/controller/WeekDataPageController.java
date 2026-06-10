package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.WeekDataPageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class WeekDataPageController {

    private final WeekDataPageService pageService;

    public WeekDataPageController(WeekDataPageService pageService) {
        this.pageService = pageService;
    }

    /** 获取所有生管周报页面配置 */
    @GetMapping("/pages")
    public ResponseEntity<ApiResponse> getAll() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(pageService.getAll()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 获取指定页面的完整数据 */
    @GetMapping("/pages/{pageKey}")
    public ResponseEntity<ApiResponse> getByPageKey(@PathVariable String pageKey) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(pageService.getByPageKey(pageKey)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 更新单个单元格 */
    @PutMapping("/pages/{pageKey}/{rowId}")
    public ResponseEntity<ApiResponse> updateCell(@PathVariable String pageKey,
                                                   @PathVariable int rowId,
                                                   @RequestBody Map<String, String> body) {
        try {
            String column = body.keySet().iterator().next();
            String value = body.get(column);
            pageService.updateCell(pageKey, rowId, column, value);
            return ResponseEntity.ok(ApiResponse.ok(null, "Updated"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 新增一行 */
    @PostMapping("/pages/{pageKey}/rows")
    public ResponseEntity<ApiResponse> addRow(@PathVariable String pageKey) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(pageService.addRow(pageKey), "Row added"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 删除一行 */
    @DeleteMapping("/pages/{pageKey}/rows/{rowId}")
    public ResponseEntity<ApiResponse> deleteRow(@PathVariable String pageKey,
                                                  @PathVariable int rowId) {
        try {
            pageService.deleteRow(pageKey, rowId);
            return ResponseEntity.ok(ApiResponse.ok(null, "Deleted"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }
}