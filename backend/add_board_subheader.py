"""
在 board_utilization_status 表首行插入子表头行。
方法：读取现有所有数据 → TRUNCATE 表 → 先插入子表头 → 再插入原数据
"""
import pymysql

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)

COL_NAMES  = ['col_a', 'col_b', 'col_c', 'col_d', 'col_e', 'col_f', 'col_g', 'col_h', 'col_i']
SUBHEADER  = ['项目组信息', '指标数据', '占比数据', '类别数据', '5月目标', '1月', '5月第1周', '环比数据', '完成时间信息']

conn = pymysql.connect(**DB_CONFIG)
cur  = conn.cursor()

# 读取现有数据（保持原顺序）
cols_sel = ', '.join(f'`{c}`' for c in COL_NAMES)
cur.execute(f'SELECT {cols_sel} FROM board_utilization_status ORDER BY id')
existing = cur.fetchall()
print(f'读取到现有数据 {len(existing)} 行')

# 清空并重置自增
cur.execute('TRUNCATE TABLE board_utilization_status')
conn.commit()

# 插入 SQL
cols_sql     = ', '.join(f'`{c}`' for c in COL_NAMES)
placeholders = ', '.join(['%s'] * len(COL_NAMES))
sql = f'INSERT INTO `board_utilization_status` ({cols_sql}) VALUES ({placeholders})'

# 先插入子表头行（id=1）
cur.execute(sql, SUBHEADER)
print('子表头行已插入 (id=1)')

# 再插入原数据行
for row in existing:
    cur.execute(sql, list(row))
print(f'原数据 {len(existing)} 行已重新插入')

conn.commit()
cur.close()
conn.close()
print('=== 完成 ===')
