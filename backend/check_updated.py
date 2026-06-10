import pymysql, sys
sys.stdout.reconfigure(encoding='utf-8')
conn = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                       password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cur = conn.cursor()

for tbl, page in [('qjy_sheet_03', 'quality-qjy-3'), ('qjy_sheet_04', 'quality-qjy-4')]:
    cur.execute(f'SELECT COUNT(*) FROM `{tbl}`')
    cnt = cur.fetchone()[0]
    cur.execute(f'SELECT * FROM `{tbl}` LIMIT 5')
    rows = cur.fetchall()
    cols = [d[0] for d in cur.description]
    print(f'\n=== {tbl} ({page}) : {cnt} rows ===')
    print(f'  Columns: {cols}')
    for r in rows:
        data = {k: v for k, v in zip(cols, r) if v and k != 'updated_at'}
        print(f'  {data}')

cur.close()
conn.close()
