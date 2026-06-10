import pymysql
conn = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                       password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cur = conn.cursor()
try:
    cur.execute("ALTER TABLE salary_monthly ADD COLUMN `social_insurance_supplement` DECIMAL(10,2) DEFAULT 0.00 AFTER `social_insurance2`")
    conn.commit()
    print("Column added OK")
except Exception as e:
    print("Already exists or error:", e)
cur.execute("SHOW COLUMNS FROM salary_monthly LIKE 'social_insurance_supplement'")
print("Column exists:", cur.fetchone())
conn.close()
