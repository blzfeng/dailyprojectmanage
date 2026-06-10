#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
固定和变动成本（mfg2_kpi_s3）DB 优化：
  1. 删除冗余表头行 id=1（成本归口/成本分类/基地/同比...）
  2. 删除计算列 col5(差异)、col6(百分比)、col7(按比例金额差异)
     这三列由前端公式计算：
       差异            = col3(26年) - col4(25年)
       百分比          = 差异 / col4
       按比例金额差异   = 差异 - col4 × 百分比
  保留列: col1(成本归口), col2(成本分类), col3(26年), col4(25年)
"""

import sys, json
sys.stdout.reconfigure(encoding='utf-8')
import pymysql

DB_CONFIG = {
    'host':     '172.16.5.124',
    'port':     3306,
    'user':     'root',
    'password': 'jpadmin123,./',
    'database': 'akpisystemman',
    'charset':  'utf8mb4',
}

PAGE_KEY   = 'mfg2-kpi-s3'
TABLE_NAME = 'mfg2_kpi_s3'
CALC_COLS  = ['col5', 'col6', 'col7']

conn = pymysql.connect(**DB_CONFIG)
cur  = conn.cursor()

# 1. 删除冗余表头行（id=1: 成本归口/成本分类/基地/同比）
cur.execute(f'DELETE FROM `{TABLE_NAME}` WHERE id = 1')
print(f'  已删除表头行 id=1 ({cur.rowcount} 行)')

# 2. 删除计算列
for col in CALC_COLS:
    try:
        cur.execute(f'ALTER TABLE `{TABLE_NAME}` DROP COLUMN `{col}`')
        print(f'  已删除列 {col}')
    except Exception as e:
        print(f'  跳过 {col}: {e}')

# 3. 更新 quality_page_config
cur.execute('SELECT column_headers, column_names FROM quality_page_config WHERE page_key = %s', (PAGE_KEY,))
row = cur.fetchone()
if row:
    headers = json.loads(row[0])
    columns = json.loads(row[1])

    calc_set     = set(CALC_COLS)
    calc_indices = {i for i, c in enumerate(columns) if c in calc_set}

    new_headers = [h for i, h in enumerate(headers) if i not in calc_indices]
    new_columns = [c for c in columns if c not in calc_set]

    cur.execute(
        'UPDATE quality_page_config SET column_headers=%s, column_names=%s WHERE page_key=%s',
        (json.dumps(new_headers, ensure_ascii=False),
         json.dumps(new_columns,  ensure_ascii=False),
         PAGE_KEY)
    )
    print(f'  已更新配置 column_names: {new_columns}')
    print(f'  已更新配置 column_headers: {new_headers}')

conn.commit()
cur.close()
conn.close()
print('\n迁移完成！')
