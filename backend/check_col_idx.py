import pymysql, json, sys
sys.stdout.reconfigure(encoding='utf-8')
conn = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                       password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')
cur = conn.cursor()
for pk in ['quality-qjy-1','quality-qjy-2','quality-qjy-3','quality-qjy-4']:
    cur.execute("SELECT column_headers, column_names FROM quality_page_config WHERE page_key=%s", (pk,))
    r = cur.fetchone()
    hdrs = json.loads(r[0]); cols = json.loads(r[1])
    print(f'\n{pk}:')
    for i,(h,c) in enumerate(zip(hdrs,cols)):
        print(f'  [{i}] header={h!r}  col={c!r}')
cur.close(); conn.close()
