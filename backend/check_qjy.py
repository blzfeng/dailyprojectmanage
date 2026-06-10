import pymysql, json, sys
sys.stdout.reconfigure(encoding='utf-8')
conn = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                       password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cur = conn.cursor()
cur.execute("SELECT page_key, table_name, sheet_name, column_headers FROM quality_page_config WHERE page_key LIKE 'quality-qjy-%' ORDER BY id")
for row in cur.fetchall():
    hdrs = json.loads(row[3])
    print(f'{row[0]} | {row[1]} | {row[2]} | cols={len(hdrs)} | first4={hdrs[:4]}')
cur.close()
conn.close()
