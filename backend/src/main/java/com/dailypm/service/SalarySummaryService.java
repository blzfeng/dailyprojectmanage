package com.dailypm.service;

import com.dailypm.repository.SalarySummaryRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class SalarySummaryService {

    private final SalarySummaryRepository repo;

    public SalarySummaryService(SalarySummaryRepository repo) {
        this.repo = repo;
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    public Map<String, Object> getSheet(String sheetKey, int page, int size) {
        List<Map<String, Object>> rows = repo.findBySheet(sheetKey, page, size);
        int total = repo.countBySheet(sheetKey);
        Map<String, Object> result = new HashMap<>();
        result.put("rows", rows);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        return result;
    }

    public void updateCell(String sheetKey, int id, String field, Object value) {
        repo.updateCell(sheetKey, id, field, value);
    }

    // ── Excel template ────────────────────────────────────────────────────────

    public byte[] generateTemplate(String sheetKey) throws Exception {
        String[] fields  = SalarySummaryRepository.SHEET_FIELDS_MAP.get(sheetKey);
        String[] headers = SalarySummaryRepository.SHEET_HEADERS_MAP.get(sheetKey);
        if (fields == null) throw new IllegalArgumentException("未知sheet: " + sheetKey);

        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("薪资汇总表");

            // ── Styles ──────────────────────────────────────────────────────
            CellStyle titleStyle = wb.createCellStyle();
            Font titleFont = wb.createFont();
            titleFont.setBold(true);
            titleFont.setColor(IndexedColors.WHITE.getIndex());
            titleFont.setFontHeightInPoints((short) 11);
            titleStyle.setFont(titleFont);
            titleStyle.setFillForegroundColor(IndexedColors.CORNFLOWER_BLUE.getIndex());
            titleStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            titleStyle.setAlignment(HorizontalAlignment.CENTER);
            titleStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            titleStyle.setBorderBottom(BorderStyle.THIN);
            titleStyle.setBorderRight(BorderStyle.THIN);

            CellStyle noteStyle = wb.createCellStyle();
            noteStyle.setFillForegroundColor(IndexedColors.LIGHT_YELLOW.getIndex());
            noteStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font noteFont = wb.createFont();
            noteFont.setItalic(true);
            noteFont.setColor(IndexedColors.DARK_RED.getIndex());
            noteStyle.setFont(noteFont);

            CellStyle dataStyle = wb.createCellStyle();
            dataStyle.setAlignment(HorizontalAlignment.CENTER);
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);
            dataStyle.setBorderTop(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);

            // ── Row 0: Instructions ─────────────────────────────────────────
            Row noteRow = sheet.createRow(0);
            noteRow.setHeight((short) 600);
            Cell noteCell = noteRow.createCell(0);
            noteCell.setCellValue("【导入说明】第3行起为数据行；第1行为固定列标题，请勿修改；数字列留空表示NULL；导入后将全量覆盖原数据");
            noteCell.setCellStyle(noteStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, headers.length - 1));

            // ── Row 1: Column headers ───────────────────────────────────────
            Row headerRow = sheet.createRow(1);
            headerRow.setHeight((short) 600);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(titleStyle);
                sheet.setColumnWidth(i, Math.max(headers[i].length() * 400 + 800, 3200));
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            wb.write(out);
            return out.toByteArray();
        }
    }

    // ── Excel import ──────────────────────────────────────────────────────────

    public int importExcel(String sheetKey, MultipartFile file) throws Exception {
        String[] fields = SalarySummaryRepository.SHEET_FIELDS_MAP.get(sheetKey);
        Set<String> strFields = SalarySummaryRepository.SHEET_STR_MAP.get(sheetKey);
        if (fields == null) throw new IllegalArgumentException("未知sheet: " + sheetKey);

        repo.deleteAll(sheetKey);
        int count = 0;

        try (Workbook wb = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = wb.getSheetAt(0);
            int lastRow = sheet.getLastRowNum();
            // Row 0 = instructions, Row 1 = headers, data starts at Row 2
            for (int ri = 2; ri <= lastRow; ri++) {
                Row row = sheet.getRow(ri);
                if (isRowEmpty(row, fields.length)) continue;

                Map<String, Object> rec = new HashMap<>();
                for (int ci = 0; ci < fields.length; ci++) {
                    Cell cell = (row != null) ? row.getCell(ci) : null;
                    String field = fields[ci];
                    Object val = readCell(cell);
                    // Force string type for string fields
                    if (val != null && strFields != null && strFields.contains(field)) {
                        val = val.toString();
                    }
                    rec.put(field, val);
                }
                repo.insertRow(sheetKey, rec);
                count++;
            }
        }
        return count;
    }

    // ── Cell helpers ──────────────────────────────────────────────────────────

    private boolean isRowEmpty(Row row, int cols) {
        if (row == null) return true;
        for (int i = 0; i < cols; i++) {
            Cell c = row.getCell(i);
            if (c != null && c.getCellType() != CellType.BLANK) return false;
        }
        return true;
    }

    private Object readCell(Cell cell) {
        if (cell == null || cell.getCellType() == CellType.BLANK) return null;
        switch (cell.getCellType()) {
            case NUMERIC: return cell.getNumericCellValue();
            case STRING: {
                String s = cell.getStringCellValue().trim();
                return s.isEmpty() ? null : s;
            }
            case BOOLEAN: return cell.getBooleanCellValue();
            case FORMULA: {
                try { return cell.getNumericCellValue(); }
                catch (Exception e) {
                    String s = cell.getStringCellValue().trim();
                    return s.isEmpty() ? null : s;
                }
            }
            default: return null;
        }
    }
}
