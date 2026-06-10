package com.dailypm.repository;

import jakarta.annotation.PostConstruct;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Set;

@Repository
public class SalaryRepository {

    private final JdbcTemplate jdbc;

    public SalaryRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostConstruct
    public void initTable() {
        try {
        initTableInternal();
        } catch (Exception e) {
            System.err.println("[SalaryRepository] 建表失败，薪资功能暂不可用: " + e.getMessage());
        }
    }

    private void initTableInternal() {
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS salary_monthly (" +
            "`id` INT AUTO_INCREMENT PRIMARY KEY," +
            "`seq_no` INT," +
            "`year_month` VARCHAR(20)," +
            "`entry_date` VARCHAR(30)," +
            "`dept` VARCHAR(100)," +
            "`section_name` VARCHAR(100)," +
            "`position_name` VARCHAR(100)," +
            "`employee_no` VARCHAR(50)," +
            "`employee_name` VARCHAR(100)," +
            "`base_salary` DECIMAL(12,2)," +
            "`standard_salary` DECIMAL(12,2)," +
            "`monthly_duty` VARCHAR(100)," +
            "`attendance_days` DECIMAL(5,1)," +
            "`seniority_coeff` INT," +
            "`seniority_pay` DECIMAL(10,2)," +
            "`piecework_pay` DECIMAL(10,2)," +
            "`perf_ratio` DECIMAL(5,2)," +
            "`actual_perf` DECIMAL(12,2)," +
            "`overtime_hours` DECIMAL(8,2)," +
            "`hourly_wage` DECIMAL(12,4)," +
            "`overtime_pay` DECIMAL(10,2)," +
            "`full_attendance` DECIMAL(10,2)," +
            "`meal_allowance` DECIMAL(10,2)," +
            "`night_allowance` DECIMAL(10,2)," +
            "`phone_allowance` DECIMAL(10,2)," +
            "`travel_allowance` DECIMAL(10,2)," +
            "`special_allowance` DECIMAL(10,2)," +
            "`training_allowance` DECIMAL(10,2)," +
            "`reward` DECIMAL(10,2)," +
            "`other_addition` DECIMAL(10,2)," +
            "`opening_bonus` DECIMAL(10,2)," +
            "`holiday_fee` DECIMAL(10,2)," +
            "`overtime_allowance` DECIMAL(10,2)," +
            "`fixed_allowance` DECIMAL(10,2)," +
            "`late_deduct` DECIMAL(10,2)," +
            "`leave_days` DECIMAL(5,1)," +
            "`daily_wage` DECIMAL(12,4)," +
            "`holiday_deduct` DECIMAL(10,2)," +
            "`responsibility_deduct` DECIMAL(10,2)," +
            "`penalty_deduct` DECIMAL(10,2)," +
            "`utility_fee` DECIMAL(10,2)," +
            "`uniform_deduct` DECIMAL(10,2)," +
            "`pre_fund` DECIMAL(10,2)," +
            "`payable_salary` DECIMAL(12,2)," +
            "`social_insurance` DECIMAL(10,2)," +
            "`provident_fund` DECIMAL(10,2)," +
            "`payable_fund3` DECIMAL(10,2)," +
            "`income_tax` DECIMAL(10,2)," +
            "`charity_deduct` DECIMAL(10,2)," +
            "`red_packet_deduct` DECIMAL(10,2)," +
            "`other_deduct` DECIMAL(10,2)," +
            "`actual_salary` DECIMAL(12,2)," +
            "`perf_score` DECIMAL(8,2)," +
            "`monthly_perf` DECIMAL(12,2)," +
            "`last_month_receivable` DECIMAL(14,2)," +
            "`already_deducted` DECIMAL(12,2)," +
            "`employment_status` VARCHAR(20)," +
            "`social_insurance2` DECIMAL(10,2)," +
            "`social_insurance_supplement` DECIMAL(10,2) DEFAULT 0.00," +
            "`provident_fund2` DECIMAL(10,2)," +
            "`required_attendance` INT," +
            "`standard_salary_bh` DECIMAL(12,2)," +
            "`perf_salary` DECIMAL(12,4)," +
            "`theoretical_salary` DECIMAL(12,4)," +
            "`total_allowance` DECIMAL(12,2)," +
            "`reward_cost` DECIMAL(12,2)," +
            "`overtime_cost` DECIMAL(12,2)," +
            "`total_deduct_cost` DECIMAL(12,2)," +
            "`payable_cost` DECIMAL(14,4)," +
            "`total_cost` DECIMAL(14,4)," +
            "`emp_insurance` DECIMAL(12,2)," +
            "`comp_insurance` DECIMAL(12,2)," +
            "`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP," +
            "`updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
        // 兼容旧表：按需补列
        try {
            jdbc.execute("ALTER TABLE salary_monthly ADD COLUMN `social_insurance_supplement` DECIMAL(10,2) DEFAULT 0.00 AFTER `social_insurance2`");
        } catch (Exception ignored) {}
        seedIfEmpty();
    }

    private void seedIfEmpty() {
        Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM salary_monthly", Integer.class);
        if (cnt != null && cnt > 0) return;

        // 写入 Excel 2026年4月 第3行数据（序号1）
        jdbc.update(
            "INSERT INTO salary_monthly (" +
            "seq_no,year_month,entry_date,dept,section_name,position_name,employee_no,employee_name," +
            "base_salary,standard_salary,monthly_duty,attendance_days," +
            "seniority_coeff,seniority_pay,piecework_pay,perf_ratio,actual_perf," +
            "overtime_hours,hourly_wage,overtime_pay," +
            "full_attendance,meal_allowance,night_allowance,phone_allowance,travel_allowance," +
            "special_allowance,training_allowance,reward,other_addition," +
            "opening_bonus,holiday_fee,overtime_allowance,fixed_allowance," +
            "late_deduct,leave_days,daily_wage,holiday_deduct,responsibility_deduct," +
            "penalty_deduct,utility_fee,uniform_deduct,pre_fund," +
            "payable_salary,social_insurance,provident_fund,payable_fund3," +
            "income_tax,charity_deduct,red_packet_deduct,other_deduct," +
            "actual_salary,perf_score,monthly_perf,last_month_receivable,already_deducted," +
            "employment_status,social_insurance2,provident_fund2,required_attendance," +
            "standard_salary_bh,perf_salary,theoretical_salary,total_allowance," +
            "reward_cost,overtime_cost,total_deduct_cost,payable_cost,total_cost," +
            "emp_insurance,comp_insurance" +
            ") VALUES (" +
            "1,'2026年4月',NULL,NULL,NULL,NULL,NULL,NULL," +   // seq~employee_name
            "NULL,NULL,NULL,NULL," +                            // base_salary~attendance_days
            "4,240.00,0.00,0.50,8946.00," +                   // seniority_coeff~actual_perf
            "16.00,NULL,NULL," +                               // overtime
            "50.00,NULL,0.00,200.00,0.00," +                  // 增加项前5
            "NULL,NULL,NULL,0.00," +                           // 增加项 special~other
            "NULL,NULL,NULL,NULL," +                            // opening_bonus~fixed
            "17.00,0.00,391.0417,0.00,0.00," +                // 扣减项前5
            "0.00,56.00,0.00,NULL," +                          // penalty~pre_fund
            "18401.00,524.96,NULL,NULL," +                     // payable_salary,social_ins,prov,fund3
            "987.60,1.00,NULL,NULL," +                         // income_tax,charity,red_packet,other
            "16887.44,96.86,8665.00,113754.25,9655.43," +     // actual_salary~already_deducted
            "'在职',1259.84,NULL,24," +                         // employment_status~required_attendance
            "17891.00,8664.6113,17610.1113,490.00," +          // standard_salary_bh~total_allowance
            "0.00,0.00,73.00,18027.1113,18761.9913," +        // reward_cost~total_cost
            "524.96,1259.84" +                                 // emp_insurance,comp_insurance
            ")"
        );
    }

    private static final Set<String> ALLOWED_FIELDS = Set.of(
        "year_month","entry_date","dept","section_name","position_name",
        "employee_no","employee_name","base_salary","standard_salary","monthly_duty",
        "attendance_days","seniority_coeff","seniority_pay","piecework_pay",
        "perf_ratio","actual_perf","overtime_hours","hourly_wage","overtime_pay",
        "full_attendance","meal_allowance","night_allowance","phone_allowance",
        "travel_allowance","special_allowance","training_allowance","reward",
        "other_addition","opening_bonus","holiday_fee","overtime_allowance","fixed_allowance",
        "late_deduct","leave_days","daily_wage","holiday_deduct","responsibility_deduct",
        "penalty_deduct","utility_fee","uniform_deduct","pre_fund","payable_salary",
        "social_insurance","provident_fund","payable_fund3","income_tax",
        "charity_deduct","red_packet_deduct","other_deduct","actual_salary",
        "perf_score","monthly_perf","last_month_receivable","already_deducted",
        "employment_status","social_insurance2","social_insurance_supplement","provident_fund2","required_attendance",
        "standard_salary_bh","perf_salary","theoretical_salary","total_allowance",
        "reward_cost","overtime_cost","total_deduct_cost","payable_cost",
        "total_cost","emp_insurance","comp_insurance"
    );

    public void updateField(int id, String fieldName, String value) {
        if (!ALLOWED_FIELDS.contains(fieldName)) {
            throw new IllegalArgumentException("不允许更新的字段: " + fieldName);
        }
        Object dbValue = (value == null || value.isBlank()) ? null : value.trim();
        jdbc.update(
            "UPDATE salary_monthly SET `" + fieldName + "` = ?, updated_at = NOW() WHERE id = ?",
            dbValue, id);
    }

    public void deleteAll() {
        jdbc.execute("DELETE FROM salary_monthly");
    }

    public List<Map<String, Object>> findAll() {
        return jdbc.queryForList(
            "SELECT * FROM salary_monthly ORDER BY seq_no, id"
        );
    }

    public void insert(Map<String, Object> rec) {
        // 公式列（perf_salary/theoretical_salary/total_allowance/reward_cost/overtime_cost/
        // total_deduct_cost/payable_cost/total_cost/emp_insurance/comp_insurance）由前端公式计算，
        // 不写入数据库，INSERT 仅包含 60 个非计算字段。
        jdbc.update(
            "INSERT INTO salary_monthly (`seq_no`,`year_month`,`entry_date`,`dept`,`section_name`," +
            "`position_name`,`employee_no`,`employee_name`,`base_salary`,`standard_salary`,`monthly_duty`," +
            "`attendance_days`,`seniority_coeff`,`seniority_pay`,`piecework_pay`,`perf_ratio`,`actual_perf`," +
            "`overtime_hours`,`hourly_wage`,`overtime_pay`,`full_attendance`,`meal_allowance`,`night_allowance`," +
            "`phone_allowance`,`travel_allowance`,`special_allowance`,`training_allowance`,`reward`," +
            "`other_addition`,`opening_bonus`,`holiday_fee`,`overtime_allowance`,`fixed_allowance`," +
            "`late_deduct`,`leave_days`,`daily_wage`,`holiday_deduct`,`responsibility_deduct`,`penalty_deduct`," +
            "`utility_fee`,`uniform_deduct`,`pre_fund`,`payable_salary`,`social_insurance`,`provident_fund`," +
            "`payable_fund3`,`income_tax`,`charity_deduct`,`red_packet_deduct`,`other_deduct`,`actual_salary`," +
            "`perf_score`,`monthly_perf`,`last_month_receivable`,`already_deducted`,`employment_status`," +
            "`social_insurance2`,`social_insurance_supplement`,`provident_fund2`,`required_attendance`,`standard_salary_bh`) VALUES (" +
            "?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            rec.get("seq_no"), rec.get("year_month"), rec.get("entry_date"), rec.get("dept"),
            rec.get("section_name"), rec.get("position_name"), rec.get("employee_no"), rec.get("employee_name"),
            rec.get("base_salary"), rec.get("standard_salary"), rec.get("monthly_duty"),
            rec.get("attendance_days"), rec.get("seniority_coeff"), rec.get("seniority_pay"),
            rec.get("piecework_pay"), rec.get("perf_ratio"), rec.get("actual_perf"),
            rec.get("overtime_hours"), rec.get("hourly_wage"), rec.get("overtime_pay"),
            rec.get("full_attendance"), rec.get("meal_allowance"), rec.get("night_allowance"),
            rec.get("phone_allowance"), rec.get("travel_allowance"), rec.get("special_allowance"),
            rec.get("training_allowance"), rec.get("reward"), rec.get("other_addition"),
            rec.get("opening_bonus"), rec.get("holiday_fee"), rec.get("overtime_allowance"),
            rec.get("fixed_allowance"), rec.get("late_deduct"), rec.get("leave_days"),
            rec.get("daily_wage"), rec.get("holiday_deduct"), rec.get("responsibility_deduct"),
            rec.get("penalty_deduct"), rec.get("utility_fee"), rec.get("uniform_deduct"),
            rec.get("pre_fund"), rec.get("payable_salary"), rec.get("social_insurance"),
            rec.get("provident_fund"), rec.get("payable_fund3"), rec.get("income_tax"),
            rec.get("charity_deduct"), rec.get("red_packet_deduct"), rec.get("other_deduct"),
            rec.get("actual_salary"), rec.get("perf_score"), rec.get("monthly_perf"),
            rec.get("last_month_receivable"), rec.get("already_deducted"), rec.get("employment_status"),
            rec.get("social_insurance2"), rec.get("social_insurance_supplement"), rec.get("provident_fund2"), rec.get("required_attendance"),
            rec.get("standard_salary_bh")
        );
    }
}