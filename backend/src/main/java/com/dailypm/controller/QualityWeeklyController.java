package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.QualityWeeklyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/quality")
public class QualityWeeklyController {

    private final QualityWeeklyService service;

    public QualityWeeklyController(QualityWeeklyService service) {
        this.service = service;
    }

    /** Get all quality weekly/monthly records */
    @GetMapping
    public ResponseEntity<ApiResponse> getAll() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getAll()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Get a specific page by page_key */
    @GetMapping("/{pageKey}")
    public ResponseEntity<ApiResponse> getByPageKey(@PathVariable String pageKey) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getByPageKey(pageKey)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Update a single cell in a quality table */
    @PutMapping("/{pageKey}/{rowId}")
    public ResponseEntity<ApiResponse> updateCell(@PathVariable String pageKey, @PathVariable int rowId,
                                                   @RequestBody java.util.Map<String, String> body) {
        try {
            String column = body.keySet().iterator().next();
            String value = body.get(column);
            service.updateCell(pageKey, rowId, column, value);
            return ResponseEntity.ok(ApiResponse.ok(null, "Updated"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Add a new row to a page's table */
    @PostMapping("/{pageKey}/rows")
    public ResponseEntity<ApiResponse> addRow(@PathVariable String pageKey,
                                               @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.addRow(pageKey, body), "Row added"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Delete a row from a page's table */
    @DeleteMapping("/{pageKey}/rows/{rowId}")
    public ResponseEntity<ApiResponse> deleteRow(@PathVariable String pageKey,
                                                  @PathVariable int rowId) {
        try {
            service.deleteRow(pageKey, rowId);
            return ResponseEntity.ok(ApiResponse.ok(null, "Deleted"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Update a column header label */
    @PutMapping("/{pageKey}/headers/{colIndex}")
    public ResponseEntity<ApiResponse> updateHeader(@PathVariable String pageKey,
                                                     @PathVariable int colIndex,
                                                     @RequestBody Map<String, String> body) {
        try {
            String newLabel = body.get("label");
            service.updateHeader(pageKey, colIndex, newLabel);
            return ResponseEntity.ok(ApiResponse.ok(null, "Header updated"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Add a new column to a page's table */
    @PostMapping("/{pageKey}/columns")
    public ResponseEntity<ApiResponse> addColumn(@PathVariable String pageKey,
                                                  @RequestBody Map<String, Object> body) {
        try {
            int afterIndex = body.containsKey("afterIndex")
                ? Integer.parseInt(String.valueOf(body.get("afterIndex"))) : -1;
            String label = body.containsKey("label") ? String.valueOf(body.get("label")) : "新列";
            return ResponseEntity.ok(ApiResponse.ok(service.addColumn(pageKey, afterIndex, label), "Column added"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Delete a column from a page's table */
    @DeleteMapping("/{pageKey}/columns/{colIndex}")
    public ResponseEntity<ApiResponse> deleteColumn(@PathVariable String pageKey,
                                                     @PathVariable int colIndex) {
        try {
            service.deleteColumn(pageKey, colIndex);
            return ResponseEntity.ok(ApiResponse.ok(null, "Column deleted"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }
}
