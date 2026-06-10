import pymysql

conn = pymysql.connect(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4'
)
cur = conn.cursor()

cur.execute("SHOW TABLES LIKE 'salary_monthly'")
exists = len(cur.fetchall()) > 0
print('salary_monthly exists:', exists)

if not exists:
    print('Creating table...')
    cur.execute(
        "CREATE TABLE IF NOT EXISTS salary_monthly ("
        "`id` INT AUTO_INCREMENT PRIMARY KEY,"
        "`seq_no` INT,"
        "`year_month` VARCHAR(20),"
        "`entry_date` VARCHAR(30),"
        "`dept` VARCHAR(100),"
        "`section_name` VARCHAR(100),"
        "`position_name` VARCHAR(100),"
        "`employee_no` VARCHAR(50),"
        "`employee_name` VARCHAR(100),"
        "`base_salary` DECIMAL(12,2),"
        "`standard_salary` DECIMAL(12,2),"
        "`monthly_duty` VARCHAR(100),"
        "`attendance_days` DECIMAL(5,1),"
        "`seniority_coeff` INT,"
        "`seniority_pay` DECIMAL(10,2),"
        "`piecework_pay` DECIMAL(10,2),"
        "`perf_ratio` DECIMAL(5,2),"
        "`actual_perf` DECIMAL(12,2),"
        "`overtime_hours` DECIMAL(8,2),"
        "`hourly_wage` DECIMAL(12,4),"
        "`overtime_pay` DECIMAL(10,2),"
        "`full_attendance` DECIMAL(10,2),"
        "`meal_allowance` DECIMAL(10,2),"
        "`night_allowance` DECIMAL(10,2),"
        "`phone_allowance` DECIMAL(10,2),"
        "`travel_allowance` DECIMAL(10,2),"
        "`special_allowance` DECIMAL(10,2),"
        "`training_allowance` DECIMAL(10,2),"
        "`reward` DECIMAL(10,2),"
        "`other_addition` DECIMAL(10,2),"
        "`opening_bonus` DECIMAL(10,2),"
        "`holiday_fee` DECIMAL(10,2),"
        "`overtime_allowance` DECIMAL(10,2),"
        "`fixed_allowance` DECIMAL(10,2),"
        "`late_deduct` DECIMAL(10,2),"
        "`leave_days` DECIMAL(5,1),"
        "`daily_wage` DECIMAL(12,4),"
        "`holiday_deduct` DECIMAL(10,2),"
        "`responsibility_deduct` DECIMAL(10,2),"
        "`penalty_deduct` DECIMAL(10,2),"
        "`utility_fee` DECIMAL(10,2),"
        "`uniform_deduct` DECIMAL(10,2),"
        "`pre_fund` DECIMAL(10,2),"
        "`payable_salary` DECIMAL(12,2),"
        "`social_insurance` DECIMAL(10,2),"
        "`provident_fund` DECIMAL(10,2),"
        "`payable_fund3` DECIMAL(10,2),"
        "`income_tax` DECIMAL(10,2),"
        "`charity_deduct` DECIMAL(10,2),"
        "`red_packet_deduct` DECIMAL(10,2),"
        "`other_deduct` DECIMAL(10,2),"
        "`actual_salary` DECIMAL(12,2),"
        "`perf_score` DECIMAL(8,2),"
        "`monthly_perf` DECIMAL(12,2),"
        "`last_month_receivable` DECIMAL(14,2),"
        "`already_deducted` DECIMAL(12,2),"
        "`employment_status` VARCHAR(20),"
        "`social_insurance2` DECIMAL(10,2),"
        "`provident_fund2` DECIMAL(10,2),"
        "`required_attendance` INT,"
        "`standard_salary_bh` DECIMAL(12,2),"
        "`perf_salary` DECIMAL(12,4),"
        "`theoretical_salary` DECIMAL(12,4),"
        "`total_allowance` DECIMAL(12,2),"
        "`reward_cost` DECIMAL(12,2),"
        "`overtime_cost` DECIMAL(12,2),"
        "`total_deduct_cost` DECIMAL(12,2),"
        "`payable_cost` DECIMAL(14,4),"
        "`total_cost` DECIMAL(14,4),"
        "`emp_insurance` DECIMAL(12,2),"
        "`comp_insurance` DECIMAL(12,2),"
        "`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,"
        "`updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    )
    conn.commit()
    print('Table created OK.')

# 写入 seed 数据
cur.execute("SELECT COUNT(*) FROM salary_monthly")
cnt = cur.fetchone()[0]
print('Current row count:', cnt)

if cnt == 0:
    print('Inserting seed data...')
    cur.execute(
        "INSERT INTO salary_monthly "
        "(`seq_no`,`year_month`,`seniority_coeff`,`seniority_pay`,`piecework_pay`,"
        "`perf_ratio`,`actual_perf`,`overtime_hours`,"
        "`full_attendance`,`night_allowance`,`phone_allowance`,`travel_allowance`,`other_addition`,"
        "`late_deduct`,`leave_days`,`daily_wage`,`holiday_deduct`,`responsibility_deduct`,"
        "`penalty_deduct`,`utility_fee`,`uniform_deduct`,"
        "`payable_salary`,`social_insurance`,`income_tax`,`charity_deduct`,"
        "`actual_salary`,`perf_score`,`monthly_perf`,`last_month_receivable`,`already_deducted`,"
        "`employment_status`,`social_insurance2`,`required_attendance`,"
        "`standard_salary_bh`,`perf_salary`,`theoretical_salary`,`total_allowance`,"
        "`reward_cost`,`overtime_cost`,`total_deduct_cost`,`payable_cost`,`total_cost`,"
        "`emp_insurance`,`comp_insurance`) "
        "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
        (1,'2026年4月',4,240.00,0.00,
         0.50,8946.00,16.00,
         50.00,0.00,200.00,0.00,0.00,
         17.00,0.00,391.0417,0.00,0.00,
         0.00,56.00,0.00,
         18401.00,524.96,987.60,1.00,
         16887.44,96.86,8665.00,113754.25,9655.43,
         '在职',1259.84,24,
         17891.00,8664.6113,17610.1113,490.00,
         0.00,0.00,73.00,18027.1113,18761.9913,
         524.96,1259.84)
    )
    conn.commit()
    print('Seed data inserted.')

cur.execute("SELECT COUNT(*) FROM salary_monthly")
print('Final row count:', cur.fetchone()[0])
conn.close()
print('Done.')