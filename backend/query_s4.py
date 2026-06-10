#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import pymysql, sys, json
sys.stdout.reconfigure(encoding='utf-8')
conn = pymysql.connect(host='172.16.5.124',port=3306,user='root',password='jpadmin123,./',database='akpisystemman',charset='utf8mb4')
cur = conn.cursor()

cur.execute('DESCRIBE mfg2_kpi_s4')
print('=== 表结构 ===')
for r in cur.fetchall(): print(r)

cur.execute('SELECT * FROM mfg2_kpi_s4')
rows = cur.fetchall()
print(f'\n=== 数据（共{len(rows)}行）===')
for r in rows: print(r)

cur.execute('SELECT column_headers, column_names FROM quality_page_config WHERE page_key=%s', ('mfg2-kpi-s4',))
cfg = cur.fetchone()
print('\n=== column_headers ===')
print(cfg[0])
print('\n=== column_names ===')
print(cfg[1])

cur.close()
conn.close()
