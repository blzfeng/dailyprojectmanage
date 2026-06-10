package com.dailypm.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.stream.Collectors;

@Repository
public class SalarySummaryRepository {

    private final JdbcTemplate jdbc;

    // ── Sheet → table name ────────────────────────────────────────────────────
    private static final Map<String, String> SHEET_TABLE = Map.of(
        "renlichi",   "salary_summary_renlichi",
        "detail25",   "salary_summary_25detail",
        "pivot",      "salary_summary_pivot",
        "yearbonus",  "salary_summary_year_bonus",
        "detail26",   "salary_summary_26detail",
        "sbu",        "salary_summary_sbu",
        "rushfee",    "salary_summary_rush_fee",
        "dividend26", "salary_summary_26dividend"
    );

    // ── Allowed fields for PATCH updates ─────────────────────────────────────
    private static final Map<String, Set<String>> ALLOWED_FIELDS = Map.of(
        "renlichi", Set.of("dept","person_count","cost_2025","rush_fee","sbu_div","adj",
                           "first_opt_i","year_bonus_2025","xlookup_aa","xlookup_ab",
                           "xlookup_ac","xlookup_ad","ann_salary_1","ann_salary_2",
                           "ann_salary_3","ann_salary_4"),
        "detail25", Set.of("year_month","entry_date","dept","emp_type","section",
                           "position_name","status","emp_no","id_no","name",
                           "pre_fund","payable_salary","ins_supplement",
                           "comp_insurance","comp_fund","remarks"),
        "pivot",    Set.of("col_a","col_b","col_c","col_d"),
        "yearbonus",Set.of("seq_no","entry_date","dept","emp_type","section",
                           "position_name","status","emp_no","id_no","name","payable_salary"),
        "detail26", Set.of("year_month","entry_date","dept","emp_type","section",
                           "position_name","status","emp_no","id_no","name",
                           "pre_fund","payable_salary","emp_type2","ins_supplement",
                           "comp_insurance","comp_fund","dividend"),
        "sbu",      Set.of("emp_no","name","amount","section","emp_type","dept"),
        "rushfee",  Set.of("section","name","emp_no","review_date","bonus_item","amount","emp_type"),
        "dividend26",Set.of("name","emp_no","amount","dept","section","emp_type")
    );

    // ── Column definitions for Excel template generation and import ───────────
    // Each entry: { fields[], headers[] }
    // String fields (non-numeric) are indicated in STR_FIELDS map

    static final String[] RENLICHI_FIELDS = {
        "dept","person_count","cost_2025","rush_fee","sbu_div","adj",
        "first_opt_i","year_bonus_2025","xlookup_aa","xlookup_ab",
        "xlookup_ac","xlookup_ad","ann_salary_1","ann_salary_2","ann_salary_3","ann_salary_4"
    };
    static final String[] RENLICHI_HEADERS = {
        "部门","人数","2025年人力成本(不含年终奖)","加急费用","SBU分红","调整项",
        "第一次优化(1月31日)","2025年年终奖","1月(工资)","2月(工资)",
        "3月(工资)","4月(工资)","年薪2026-1","年薪2026-2","年薪2026-3","年薪2026-4"
    };
    static final Set<String> RENLICHI_STR = Set.of("dept");

    static final String[] DETAIL25_FIELDS = {
        "year_month","entry_date","dept","emp_type","section","position_name","status",
        "emp_no","id_no","name","pre_fund","payable_salary","ins_supplement",
        "comp_insurance","comp_fund","remarks"
    };
    static final String[] DETAIL25_HEADERS = {
        "年月","入职时间","部门","员工类型","课室","真实职位","在离职",
        "工号","身份证号","姓名","应付前公积金(K)","应付工资(L)",
        "社保补缴(M)","公司社保(N)","公司公积金(O)","备注"
    };
    static final Set<String> DETAIL25_STR = Set.of(
        "year_month","entry_date","dept","emp_type","section","position_name",
        "status","emp_no","id_no","name","remarks"
    );

    static final String[] PIVOT_FIELDS = {"col_a","col_b","col_c","col_d"};
    static final String[] PIVOT_HEADERS = {"员工类型2/部门","求和项:人力成本","计数项:序号","计数(D)"};
    static final Set<String> PIVOT_STR = Set.of("col_a","col_b");

    static final String[] YEARBONUS_FIELDS = {
        "seq_no","entry_date","dept","emp_type","section","position_name",
        "status","emp_no","id_no","name","payable_salary"
    };
    static final String[] YEARBONUS_HEADERS = {
        "序号","入职时间","部门","员工类型","课室","真实职位",
        "在离职","工号","身份证号","姓名","应付工资"
    };
    static final Set<String> YEARBONUS_STR = Set.of(
        "entry_date","dept","emp_type","section","position_name","status","emp_no","id_no","name"
    );

    static final String[] DETAIL26_FIELDS = {
        "year_month","entry_date","dept","emp_type","section","position_name","status",
        "emp_no","id_no","name","pre_fund","payable_salary","emp_type2",
        "ins_supplement","comp_insurance","comp_fund","dividend"
    };
    static final String[] DETAIL26_HEADERS = {
        "年月","入职时间","部门","员工类型","课室","真实职位","在离职",
        "工号","身份证号","姓名","应付前公积金(K)","应付工资(L)","员工类型2(M)",
        "社保补缴(N)","公司社保(O)","公司公积金(P)","分红(R)"
    };
    static final Set<String> DETAIL26_STR = Set.of(
        "year_month","entry_date","dept","emp_type","section","position_name",
        "status","emp_no","id_no","name","emp_type2"
    );

    static final String[] SBU_FIELDS = {"emp_no","name","amount","section","emp_type","dept"};
    static final String[] SBU_HEADERS = {"工号","姓名","分配金额","课室","员工分类","部门"};
    static final Set<String> SBU_STR = Set.of("emp_no","name","section","emp_type","dept");

    static final String[] RUSHFEE_FIELDS = {"section","name","emp_no","review_date","bonus_item","amount","emp_type"};
    static final String[] RUSHFEE_HEADERS = {"课室","姓名","工号","审核日期","奖励项目","金额","员工分类"};
    static final Set<String> RUSHFEE_STR = Set.of("section","name","emp_no","review_date","bonus_item","emp_type");

    static final String[] DIVIDEND26_FIELDS = {"name","emp_no","amount","dept","section","emp_type"};
    static final String[] DIVIDEND26_HEADERS = {"姓名","工号","金额","部门","课室","员工分类"};
    static final Set<String> DIVIDEND26_STR = Set.of("name","emp_no","dept","section","emp_type");

    // ── Lookup maps for import ────────────────────────────────────────────────
    public static final Map<String, String[]> SHEET_FIELDS_MAP = new LinkedHashMap<>();
    public static final Map<String, String[]> SHEET_HEADERS_MAP = new LinkedHashMap<>();
    public static final Map<String, Set<String>> SHEET_STR_MAP = new LinkedHashMap<>();

    static {
        SHEET_FIELDS_MAP.put("renlichi",   RENLICHI_FIELDS);
        SHEET_FIELDS_MAP.put("detail25",   DETAIL25_FIELDS);
        SHEET_FIELDS_MAP.put("pivot",      PIVOT_FIELDS);
        SHEET_FIELDS_MAP.put("yearbonus",  YEARBONUS_FIELDS);
        SHEET_FIELDS_MAP.put("detail26",   DETAIL26_FIELDS);
        SHEET_FIELDS_MAP.put("sbu",        SBU_FIELDS);
        SHEET_FIELDS_MAP.put("rushfee",    RUSHFEE_FIELDS);
        SHEET_FIELDS_MAP.put("dividend26", DIVIDEND26_FIELDS);

        SHEET_HEADERS_MAP.put("renlichi",   RENLICHI_HEADERS);
        SHEET_HEADERS_MAP.put("detail25",   DETAIL25_HEADERS);
        SHEET_HEADERS_MAP.put("pivot",      PIVOT_HEADERS);
        SHEET_HEADERS_MAP.put("yearbonus",  YEARBONUS_HEADERS);
        SHEET_HEADERS_MAP.put("detail26",   DETAIL26_HEADERS);
        SHEET_HEADERS_MAP.put("sbu",        SBU_HEADERS);
        SHEET_HEADERS_MAP.put("rushfee",    RUSHFEE_HEADERS);
        SHEET_HEADERS_MAP.put("dividend26", DIVIDEND26_HEADERS);

        SHEET_STR_MAP.put("renlichi",   RENLICHI_STR);
        SHEET_STR_MAP.put("detail25",   DETAIL25_STR);
        SHEET_STR_MAP.put("pivot",      PIVOT_STR);
        SHEET_STR_MAP.put("yearbonus",  YEARBONUS_STR);
        SHEET_STR_MAP.put("detail26",   DETAIL26_STR);
        SHEET_STR_MAP.put("sbu",        SBU_STR);
        SHEET_STR_MAP.put("rushfee",    RUSHFEE_STR);
        SHEET_STR_MAP.put("dividend26", DIVIDEND26_STR);
    }

    public SalarySummaryRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    public List<Map<String, Object>> findBySheet(String sheetKey, int page, int size) {
        String table = resolveTable(sheetKey);
        int offset = (page - 1) * size;
        return jdbc.queryForList("SELECT * FROM `" + table + "` LIMIT ? OFFSET ?", size, offset);
    }

    public int countBySheet(String sheetKey) {
        String table = resolveTable(sheetKey);
        Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM `" + table + "`", Integer.class);
        return cnt != null ? cnt : 0;
    }

    // ── Update single cell ────────────────────────────────────────────────────

    public void updateCell(String sheetKey, int id, String field, Object value) {
        Set<String> allowed = ALLOWED_FIELDS.get(sheetKey);
        if (allowed == null || !allowed.contains(field)) {
            throw new IllegalArgumentException("不允许更新字段: " + field);
        }
        String table = resolveTable(sheetKey);
        jdbc.update("UPDATE `" + table + "` SET `" + field + "` = ? WHERE id = ?", value, id);
    }

    // ── Import: delete all + bulk insert ─────────────────────────────────────

    public void deleteAll(String sheetKey) {
        String table = resolveTable(sheetKey);
        jdbc.update("DELETE FROM `" + table + "`");
        // Reset auto-increment so IDs start fresh
        try {
            jdbc.update("ALTER TABLE `" + table + "` AUTO_INCREMENT = 1");
        } catch (Exception ignored) {}
    }

    public void insertRow(String sheetKey, Map<String, Object> row) {
        String table = resolveTable(sheetKey);
        String[] fields = SHEET_FIELDS_MAP.get(sheetKey);
        if (fields == null) throw new IllegalArgumentException("未知sheet: " + sheetKey);

        String cols = Arrays.stream(fields).map(f -> "`" + f + "`").collect(Collectors.joining(","));
        String placeholders = Arrays.stream(fields).map(f -> "?").collect(Collectors.joining(","));
        Object[] params = Arrays.stream(fields).map(row::get).toArray();

        jdbc.update("INSERT INTO `" + table + "` (" + cols + ") VALUES (" + placeholders + ")", params);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String resolveTable(String sheetKey) {
        String table = SHEET_TABLE.get(sheetKey);
        if (table == null) throw new IllegalArgumentException("未知sheet: " + sheetKey);
        return table;
    }
}
