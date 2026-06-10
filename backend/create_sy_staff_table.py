import pymysql

conn = pymysql.connect(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4'
)
cursor = conn.cursor()
cursor.execute("""
CREATE TABLE IF NOT EXISTS sy_staff_roster (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seq_no INT,
  category VARCHAR(50),
  name VARCHAR(100),
  employee_no VARCHAR(50),
  dept VARCHAR(100),
  section_name VARCHAR(100),
  position VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
""")
conn.commit()
cursor.execute("SHOW TABLES LIKE 'sy_staff_roster'")
row = cursor.fetchone()
print("Table result:", row)
cursor.execute("DESCRIBE sy_staff_roster")
rows = cursor.fetchall()
for r in rows:
    print(r)
conn.close()
print("Done!")
