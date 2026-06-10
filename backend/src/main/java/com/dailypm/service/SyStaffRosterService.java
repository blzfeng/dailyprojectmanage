package com.dailypm.service;

import com.dailypm.repository.SyStaffRosterRepository;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SyStaffRosterService {

    private final SyStaffRosterRepository repo;

    public SyStaffRosterService(SyStaffRosterRepository repo) {
        this.repo = repo;
    }

    public List<Map<String, Object>> getAll() {
        return repo.findAll();
    }

    public void updateField(int id, String field, String value) {
        repo.updateField(id, field, value);
    }

    public Map<String, Object> pickerList(int page, int pageSize, String keyword) {
        int offset = (page - 1) * pageSize;
        List<Map<String, Object>> rows = repo.pickerQueryList(keyword, pageSize, offset);
        int total = repo.pickerQueryCount(keyword);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("rows", rows);
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("total", total);
        meta.put("page", page);
        meta.put("pageSize", pageSize);
        result.put("meta", meta);
        result.put("idColumn", "employee_no");
        result.put("nameColumn", "name");
        result.put("gangweiColumn", "position");
        Map<String, String> colLabels = new LinkedHashMap<>();
        colLabels.put("employee_no", "工号");
        colLabels.put("name", "姓名");
        colLabels.put("dept", "部门");
        colLabels.put("section_name", "课室");
        colLabels.put("position", "岗位");
        result.put("colLabels", colLabels);
        return result;
    }

    public List<String> pickerAllIds(String keyword) {
        return repo.pickerAllIds(keyword);
    }

    public String lookupName(String employeeNo) {
        return repo.lookupNameByEmployeeNo(employeeNo);
    }

    /**
     * 覆盖导入：清空旧数据，重新插入 Excel 中的全部行。
     * Excel 结构：第1行标题（跳过）、第2行列头（跳过）、第3行起为数据。
     * 列顺序：序号、类别、姓名、工号、部门、课室、岗位
     */
    public int importExcel(MultipartFile file) throws Exception {
        repo.deleteAll();
        int count = 0;
        try (Workbook wb = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = wb.getSheetAt(0);
            int lastRow = sheet.getLastRowNum();
            // 跳过第0行（大标题）和第1行（列头），从第2行（index=2）开始读数据
            for (int ri = 2; ri <= lastRow; ri++) {
                Row row = sheet.getRow(ri);
                if (isRowEmpty(row)) continue;

                Map<String, Object> rec = new HashMap<>();
                rec.put("seq_no",       readCellAsInt(row, 0));
                rec.put("category",     readCellAsString(row, 1));
                rec.put("name",         readCellAsString(row, 2));
                rec.put("employee_no",  readCellAsString(row, 3));
                rec.put("dept",         readCellAsString(row, 4));
                rec.put("section_name", readCellAsString(row, 5));
                rec.put("position",     readCellAsString(row, 6));

                repo.insert(rec);
                count++;
            }
        }
        return count;
    }

    private boolean isRowEmpty(Row row) {
        if (row == null) return true;
        for (int i = 0; i < 7; i++) {
            Cell c = row.getCell(i);
            if (c != null && c.getCellType() != CellType.BLANK) return false;
        }
        return true;
    }

    private String readCellAsString(Row row, int col) {
        if (row == null) return null;
        Cell cell = row.getCell(col);
        if (cell == null || cell.getCellType() == CellType.BLANK) return null;
        switch (cell.getCellType()) {
            case NUMERIC: {
                double d = cell.getNumericCellValue();
                long l = (long) d;
                return (d == l) ? String.valueOf(l) : String.valueOf(d);
            }
            case STRING: {
                String s = cell.getStringCellValue().trim();
                return s.isEmpty() ? null : s;
            }
            case FORMULA: {
                try {
                    double d = cell.getNumericCellValue();
                    long l = (long) d;
                    return String.valueOf(d == l ? l : d);
                } catch (Exception e) {
                    return cell.getStringCellValue().trim();
                }
            }
            default: return null;
        }
    }

    private Integer readCellAsInt(Row row, int col) {
        String s = readCellAsString(row, col);
        if (s == null) return null;
        try {
            return (int) Double.parseDouble(s);
        } catch (Exception e) {
            return null;
        }
    }
}
