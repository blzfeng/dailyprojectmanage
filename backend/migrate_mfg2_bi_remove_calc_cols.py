#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
删除 mfg2_kpi_s2 表中的计算列（这些列将由前端公式计算得出，无需存储）：
  col4  = 营收增长   公式: (col2-col3)/col3
  col7  = 利润增长   公式: col5-col6
  col8  = 利润率26年 公式: col5/col2
  col9  = 利润率25年 公式: col6/col3
  col10 = 利润率增长  公式: col8-col9
  col11 = 绝对值     公式: col10_fraction * col2
保留列: col1(厂部), col2(营收26年), col3(营收25年), col5(利润26年), col6(利润25年), col12(采购降本)
"""

import sys, json
sys.stdout.reconfigure(encoding='utf-8')
import pymysql

DB_CONFIG = {
    'host': '172.16.5.124',
    'port': 3306,
    'user': 'root',
    'password': 'jpadmin123,./',
    'database': 'akpisystemman',
    'charset': 'utf8mb4',
}

CALC_COLS  = ['col4', 'col7', 'col8', 'col9', 'col10', 'col11']
PAGE_KEY   = 'mfg2-kpi-s2'
TABLE_NAME = 'mfg2_kpi_s2'

conn = pymysql.connect(**DB_CONFIG)
cur  = conn.cursor()

# ---- 1. 删除数据表中的计算列 ----
for col in CALC_COLS:
    try:
        cur.execute(f'ALTER TABLE `{TABLE_NAME}` DROP COLUMN `{col}`')
        print(f'  已删除列 {col}')
    except Exception as e:
        print(f'  跳过 {col}: {e}')

# ---- 2. 更新 quality_page_config ----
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
else:
    print('  未找到 quality_page_config 记录，跳过')

conn.commit()
cur.close()
conn.close()
print('\n迁移完成！')
