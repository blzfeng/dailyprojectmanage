package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.SyStaffRosterService;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/sy-staff")
public class SyStaffRosterController {

    private final SyStaffRosterService service;

    public SyStaffRosterController(SyStaffRosterService service) {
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

    /** 员工选择器 — 分页列表（供满意度调查推送弹窗使用） */
    @GetMapping("/picker-list")
    public ResponseEntity<ApiResponse> pickerList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(defaultValue = "") String keyword) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.pickerList(page, pageSize, keyword)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 员工选择器 — 全量工号（供"全选搜索结果"使用） */
    @GetMapping("/picker-all-ids")
    public ResponseEntity<ApiResponse> pickerAllIds(@RequestParam(defaultValue = "") String keyword) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.pickerAllIds(keyword)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** 下载导入模板 */
    @GetMapping("/template")
    public void downloadTemplate(HttpServletResponse response) throws Exception {
        String filename = URLEncoder.encode("泗阳花名册导入模板.xlsx", StandardCharsets.UTF_8).replace("+", "%20");
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader("Content-Disposition", "attachment; filename*=UTF-8''" + filename);

        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("泗阳花名册");

            // 大标题行（第0行）— 与导入格式保持一致，导入时会跳过此行
            CellStyle titleStyle = wb.createCellStyle();
            Font titleFont = wb.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);
            titleStyle.setAlignment(HorizontalAlignment.CENTER);
            titleStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            Row titleRow = sheet.createRow(0);
            titleRow.setHeightInPoints(30);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("泗阳花名册");
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 6));

            // 列头行（第1行）— 导入时跳过，仅供用户参考
            CellStyle headerStyle = wb.createCellStyle();
            Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setBorderTop(BorderStyle.THIN);
            headerStyle.setBorderLeft(BorderStyle.THIN);
            headerStyle.setBorderRight(BorderStyle.THIN);
            String[] headers = {"序号", "类别", "姓名", "工号", "部门", "课室", "岗位"};
            Row headerRow = sheet.createRow(1);
            headerRow.setHeightInPoints(22);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // 示例数据行（第2行起）— 可直接填写真实数据替换
            CellStyle dataStyle = wb.createCellStyle();
            Font dataFont = wb.createFont();
            dataFont.setColor(IndexedColors.GREY_50_PERCENT.getIndex());
            dataFont.setItalic(true);
            dataStyle.setFont(dataFont);
            dataStyle.setAlignment(HorizontalAlignment.CENTER);
            dataStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderTop(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);
            Row exampleRow = sheet.createRow(2);
            Object[] example = {1, "正式员工", "张三", "SY20250001", "生产部", "一课", "操作员"};
            for (int i = 0; i < example.length; i++) {
                Cell cell = exampleRow.createCell(i);
                if (example[i] instanceof Integer) {
                    cell.setCellValue((Integer) example[i]);
                } else {
                    cell.setCellValue((String) example[i]);
                }
                cell.setCellStyle(dataStyle);
            }

            // 列宽
            sheet.setColumnWidth(0, 8 * 256);
            sheet.setColumnWidth(1, 15 * 256);
            sheet.setColumnWidth(2, 12 * 256);
            sheet.setColumnWidth(3, 16 * 256);
            sheet.setColumnWidth(4, 20 * 256);
            sheet.setColumnWidth(5, 20 * 256);
            sheet.setColumnWidth(6, 20 * 256);

            wb.write(response.getOutputStream());
        }
    }

    /** 导入 Excel（覆盖替换全量数据） */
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
            return ResponseEntity.ok(ApiResponse.ok(null, "导入成功，共导入 " + count + " 条记录"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("导入失败: " + e.getMessage()));
        }
    }
}
