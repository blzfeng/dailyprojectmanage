#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import pymysql, sys
sys.stdout.reconfigure(encoding='utf-8')

DB = dict(host='172.16.5.124', port=3306, user='root',
          password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')

conn = pymysql.connect(**DB)
cur = conn.cursor()

cur.execute('DESCRIBE base_operation_kpi_2026')
print('=== 表结构 ===')
for r in cur.fetchall():
    print(r)
print()

cur.execute('SELECT id, seq_no, kpi_name, month_target FROM base_operation_kpi_2026 ORDER BY id')
rows = cur.fetchall()
print(f'=== DB行数: {len(rows)} ===')
for r in rows:
    print(f'id={r[0]:2} | seq={str(r[1]):5} | name={str(r[2] or "")[:40]:42} | month_target={r[3]}')

cur.close()
conn.close()
