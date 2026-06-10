import pymysql

conn = pymysql.connect(host='172.16.5.124', port=3306, user='root', password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cursor = conn.cursor()
cursor.execute("SHOW TABLES LIKE 'sy_staff_roster'")
print('Found tables:', cursor.fetchall())
cursor.execute("DESCRIBE sy_staff_roster")
for row in cursor.fetchall():
    print(row)
conn.close()
print("OK")
