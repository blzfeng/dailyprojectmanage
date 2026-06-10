import pymysql, json, sys
sys.stdout.reconfigure(encoding='utf-8')

conn = pymysql.connect(host='172.16.5.124', port=3306, user='root', password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cursor = conn.cursor(pymysql.cursors.DictCursor)
cursor.execute("SELECT COUNT(*) as cnt FROM sy_staff_roster")
print("Total rows:", cursor.fetchone()['cnt'])
cursor.execute("SELECT seq_no, category, name, employee_no, dept, section_name, position FROM sy_staff_roster LIMIT 5")
rows = cursor.fetchall()
print(json.dumps(rows, ensure_ascii=False, indent=2, default=str))
conn.close()
