import pymysql, json, sys
sys.stdout.reconfigure(encoding='utf-8')
conn = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                       password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cur = conn.cursor()
cur.execute("SELECT column_headers, column_names FROM quality_page_config WHERE page_key='quality-qjy-1'")
row = cur.fetchone()
hdrs = json.loads(row[0])
cols = json.loads(row[1])
for i, (h, c) in enumerate(zip(hdrs, cols)):
    print(f'  {i:2d}  header={h!r:20s}  col={c!r}')
cur.execute("SELECT * FROM qjy_sheet_01 LIMIT 3")
rows = cur.fetchall()
desc = [d[0] for d in cur.description]
print('\nSample rows:')
for r in rows:
    print({k:v for k,v in zip(desc,r) if v})
cur.close(); conn.close()
