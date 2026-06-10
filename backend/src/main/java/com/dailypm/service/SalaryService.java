package com.dailypm.service;

import com.dailypm.repository.SalaryRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SalaryService {

    private final SalaryRepository repo;

    // 列字段顺序（与模版列顺序完全一致）
    // 注：绩效工资/理论工资/补贴/奖励补贴/加班费(制造)/扣罚/应付工资/总成本/员工个人承担医社保/公司承担医社保
    //     由公式自动生成，不在导入模版中体现
    static final String[] IMPORT_COLUMNS = {
        "seq_no","year_month","entry_date","dept","section_name",
        "position_name","employee_no","employee_name","base_salary","standard_salary",
        "monthly_duty","attendance_days","seniority_coeff","seniority_pay","piecework_pay",
        "perf_ratio","actual_perf",
        "overtime_hours","hourly_wage","overtime_pay",
        "full_attendance","meal_allowance","night_allowance","phone_allowance","travel_allowance",
        "special_allowance","training_allowance","reward","other_addition",
        "opening_bonus","holiday_fee","overtime_allowance","fixed_allowance",
        "late_deduct","leave_days","daily_wage","holiday_deduct","responsibility_deduct",
        "penalty_deduct","utility_fee","uniform_deduct",
        "pre_fund","payable_salary",
        "social_insurance","provident_fund","payable_fund3","income_tax",
        "charity_deduct","red_packet_deduct","other_deduct",
        "actual_salary","perf_score","monthly_perf",
        "last_month_receivable","already_deducted","employment_status",
        "social_insurance2","social_insurance_supplement","provident_fund2","required_attendance",
        "standard_salary_bh"
    };

    // 模版列显示标题（与 IMPORT_COLUMNS 一一对应，公式生成列不含在内）
    private static final String[] TEMPLATE_HEADERS = {
        "序号","年月","入职时间","部门","课室","岗位","工号","姓名","基本工资","标准工资",
        "本月职务","出勤天数","工龄系数","工龄","计件工资",
        "绩效占比","实际绩效",
        "加班时间","时工资","加班费",
        "满勤","餐贴","夜班补贴","话费补贴","出差","特殊补贴","培训补贴","奖励","其他项",
        "开门红包","过节费","加班津贴","固定补贴",
        "迟到漏打卡","请假天数","日工资","假期","责任","判责扣款","水电费","工作服扣款",
        "应付前公积金1","应付工资",
        "社医保","应付后公积金2","应付后公积金3","个税","爱心捐赠","开门红包(扣款)","其他扣款",
        "实发工资","绩效得分","当月绩效(元)",
        "上月应收","已扣","在离职",
        "社保2","社保补缴","公积金2","应出勤天数",
        "标准工资(BH)"
        // 以下由公式自动生成，模版中不体现：
        // 绩效工资、理论工资、补贴、奖励补贴、加班费(制造)、扣罚、应付工资、总成本、公司承担医社保、公司承担公积金
    };

    // 模版示例数据（对应 IMPORT_COLUMNS 顺序，公式生成列不含在内）
    private static final Object[] EXAMPLE_ROW = {
        1,"2026年4月",null,null,null,null,null,null,null,null,
        null,null,4,240.0,0.0,
        0.5,8946.0,
        16.0,null,null,
        50.0,null,0.0,200.0,0.0,null,null,null,0.0,
        null,null,null,null,
        17.0,0.0,391.0417,0.0,0.0,0.0,56.0,0.0,
        null,18401.0,
        524.96,null,null,987.6,1.0,null,null,
        16887.44,96.86,8665.0,
        113754.25,9655.43,"在职",
        1259.84,0.0,null,24,
        17891.0
    };

    public SalaryService(SalaryRepository repo) {
        this.repo = repo;
    }

    public List<Map<String, Object>> getAll() {
        return repo.findAll();
    }

    public void add(Map<String, Object> rec) {
        repo.insert(rec);
    }

    public void updateField(int id, String field, String value) {
        repo.updateField(id, field, value);
    }

    /** 生成 xlsx 导入模版 */
    public byte[] generateTemplate() throws Exception {
        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("月薪资核算");

            // 标题行样式
            CellStyle titleStyle = wb.createCellStyle();
            Font titleFont = wb.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 11);
            titleStyle.setFont(titleFont);
            titleStyle.setFillForegroundColor(IndexedColors.CORNFLOWER_BLUE.getIndex());
            titleStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            titleStyle.setAlignment(HorizontalAlignment.CENTER);
            titleStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            titleStyle.setBorderBottom(BorderStyle.THIN);
            titleStyle.setBorderRight(BorderStyle.THIN);
            Font whiteFont = wb.createFont();
            whiteFont.setBold(true);
            whiteFont.setColor(IndexedColors.WHITE.getIndex());
            whiteFont.setFontHeightInPoints((short) 11);
            titleStyle.setFont(whiteFont);

            // 说明行样式（灰色背景）
            CellStyle noteStyle = wb.createCellStyle();
            noteStyle.setFillForegroundColor(IndexedColors.LIGHT_YELLOW.getIndex());
            noteStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font noteFont = wb.createFont();
            noteFont.setItalic(true);
            noteFont.setColor(IndexedColors.DARK_RED.getIndex());
            noteStyle.setFont(noteFont);

            // 数据行样式
            CellStyle dataStyle = wb.createCellStyle();
            dataStyle.setAlignment(HorizontalAlignment.CENTER);
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);
            dataStyle.setBorderTop(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);

            // 第0行：说明
            Row noteRow = sheet.createRow(0);
            noteRow.setHeight((short) 600);
            Cell noteCell = noteRow.createCell(0);
            noteCell.setCellValue("【导入说明】第3行起为数据行；第1行为固定列标题，请勿修改；数字列留空表示NULL；序号列可自定义；标绿色为参考示例行，导入前请删除");
            noteCell.setCellStyle(noteStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, TEMPLATE_HEADERS.length - 1));

            // 第1行：列标题
            Row headerRow = sheet.createRow(1);
            headerRow.setHeight((short) 600);
            for (int i = 0; i < TEMPLATE_HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(TEMPLATE_HEADERS[i]);
                cell.setCellStyle(titleStyle);
                sheet.setColumnWidth(i, Math.max(TEMPLATE_HEADERS[i].length() * 400 + 800, 3200));
            }

            // 第2行：示例数据（参考行，用户可删除）
            CellStyle exStyle = wb.createCellStyle();
            exStyle.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
            exStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            exStyle.setAlignment(HorizontalAlignment.CENTER);
            exStyle.setBorderBottom(BorderStyle.THIN);
            exStyle.setBorderRight(BorderStyle.THIN);

            Row exRow = sheet.createRow(2);
            for (int i = 0; i < EXAMPLE_ROW.length && i < IMPORT_COLUMNS.length; i++) {
                Cell cell = exRow.createCell(i);
                cell.setCellStyle(exStyle);
                Object val = EXAMPLE_ROW[i];
                if (val == null) {
                    cell.setBlank();
                } else if (val instanceof Number) {
                    cell.setCellValue(((Number) val).doubleValue());
                } else {
                    cell.setCellValue(val.toString());
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            wb.write(out);
            return out.toByteArray();
        }
    }

    /** 解析上传的 xlsx/xls，覆盖全量数据后重新插入，返回成功插入行数 */
    public int importExcel(MultipartFile file) throws Exception {
        // 先清空旧数据，再全量插入（覆盖模式）
        repo.deleteAll();
        int count = 0;
        try (Workbook wb = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = wb.getSheetAt(0);
            int lastRow = sheet.getLastRowNum();
            // 第0行说明，第1行标题，数据从第2行开始
            for (int ri = 2; ri <= lastRow; ri++) {
                Row row = sheet.getRow(ri);
                if (isRowEmpty(row, IMPORT_COLUMNS.length)) continue;

                Map<String, Object> rec = new HashMap<>();
                for (int ci = 0; ci < IMPORT_COLUMNS.length; ci++) {
                    Cell cell = (row != null) ? row.getCell(ci) : null;
                    rec.put(IMPORT_COLUMNS[ci], readCell(cell));
                }
                repo.insert(rec);
                count++;
            }
        }
        return count;
    }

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
            case STRING:  {
                String s = cell.getStringCellValue().trim();
                return s.isEmpty() ? null : s;
            }
            case BOOLEAN: return cell.getBooleanCellValue();
            case FORMULA: {
                try { return cell.getNumericCellValue(); }
                catch (Exception e) { return cell.getStringCellValue().trim(); }
            }
            default: return null;
        }
    }
}