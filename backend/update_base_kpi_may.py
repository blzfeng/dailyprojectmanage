#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从 Excel 读取 M/N/O/P 列（5月目标/第1周/第2周/第3周）
更新 base_operation_kpi_2026 对应行
"""
import sys, json, datetime
import openpyxl, pymysql
sys.stdout.reconfigure(encoding='utf-8')

EXCEL_PATH = 'F:/BLZ-金牌工作/接口开发文件/2026年基地运营指标_new.xlsx'
DB = dict(host='172.16.5.124', port=3306, user='root',
          password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')

# -----------------------------------------------------------
# 百分比行（DB seq_no）：前端 isPctMonthRow 规则
PCT_SEQS = {'1', '2', '3', '4', '8', '12', '13'}

def fmt_val(raw, seq_no):
    """把 Excel 原始值格式化为数据库存储格式"""
    if raw is None:
        return None
    if isinstance(raw, str):
        return raw.strip() if raw.strip() else None
    if isinstance(raw, (int, float)):
        if str(seq_no) in PCT_SEQS:
            pct = raw * 100
            # 保留两位小数，去掉末尾多余零
            s = f'{pct:.2f}'
            s = s.rstrip('0').rstrip('.')
            return s + '%'
        else:
            if isinstance(raw, float) and raw == int(raw):
                return str(int(raw))
            return str(raw)
    return str(raw)

# -----------------------------------------------------------
# 1. 读取 Excel 数据行
wb = openpyxl.load_workbook(EXCEL_PATH, data_only=True)
ws = wb.active
print(f'Excel Sheet: {ws.title}，共 {ws.max_row} 行')

# 数据行从第5行开始（跳过标题行 1-4）；第12行是任务型KPI标题，也跳过
excel_rows = []
for r in range(5, ws.max_row + 1):
    b_val = ws.cell(row=r, column=2).value   # 序号列
    d_val = ws.cell(row=r, column=4).value   # KPI名称
    # 跳过第二段标题行（序号列为'序号'文字 或 名称列为空且序号为文字）
    if isinstance(b_val, str) and b_val.strip() in ('序号', ''):
        continue
    if d_val is None and b_val is None:
        continue
    m_val = ws.cell(row=r, column=13).value
    n_val = ws.cell(row=r, column=14).value
    o_val = ws.cell(row=r, column=15).value
    p_val = ws.cell(row=r, column=16).value
    excel_rows.append({
        'excel_row': r,
        'kpi_name':  str(d_val).strip() if d_val else '',
        'm': m_val, 'n': n_val, 'o': o_val, 'p': p_val,
    })

print(f'有效数据行: {len(excel_rows)} 行')

# -----------------------------------------------------------
# 2. 查询数据库：获取配置 + KPI行
conn = pymysql.connect(**DB)
cur = conn.cursor()

# 获取列配置
cur.execute("SELECT column_headers, column_names FROM quality_page_config WHERE page_key='base-kpi-2026'")
cfg = cur.fetchone()
col_headers = json.loads(cfg[0])
col_names   = json.loads(cfg[1])
print('\n列配置:')
for i, (h, n) in enumerate(zip(col_headers, col_names)):
    print(f'  [{i}] {h} → {n}')

# 找 month_target 和三个周列的实际列名
month_target_col = 'month_target'
week_cols = []
for i, h in enumerate(col_headers):
    if '第' in h and '周' in h and '月' in h:
        week_cols.append((h, col_names[i]))
print(f'\nmonth_target 列: {month_target_col}')
print(f'周列: {week_cols}')

if len(week_cols) < 3:
    print('\n[WARNING] 找到的周列不足3个，请检查配置')

# 获取所有 KPI 行
cur.execute('SELECT id, seq_no, kpi_name FROM base_operation_kpi_2026 ORDER BY id')
db_rows = {str(r[2]).strip(): {'id': r[0], 'seq_no': str(r[1])} for r in cur.fetchall()}

# -----------------------------------------------------------
# 3. 匹配 Excel 行 → DB 行，执行更新
print('\n=== 更新计划 ===')
update_count = 0
skip_count   = 0

for ex in excel_rows:
    name = ex['kpi_name']
    if name not in db_rows:
        print(f'  [SKIP] 未找到匹配行: "{name}"')
        skip_count += 1
        continue

    db = db_rows[name]
    row_id  = db['id']
    seq_no  = db['seq_no']

    # 格式化四列值
    v_target = fmt_val(ex['m'], seq_no)
    v_w1     = fmt_val(ex['n'], seq_no) if len(week_cols) >= 1 else None
    v_w2     = fmt_val(ex['o'], seq_no) if len(week_cols) >= 2 else None
    v_w3     = fmt_val(ex['p'], seq_no) if len(week_cols) >= 3 else None

    w1_col = week_cols[0][1] if len(week_cols) >= 1 else None
    w2_col = week_cols[1][1] if len(week_cols) >= 2 else None
    w3_col = week_cols[2][1] if len(week_cols) >= 3 else None

    print(f'  id={row_id} seq={seq_no} [{name[:20]}]')
    print(f'    month_target={repr(v_target)}  w1={repr(v_w1)}  w2={repr(v_w2)}  w3={repr(v_w3)}')

    # 构建 UPDATE SQL
    set_parts = [f'`{month_target_col}`=%s']
    vals = [v_target]
    if w1_col:
        set_parts.append(f'`{w1_col}`=%s')
        vals.append(v_w1)
    if w2_col:
        set_parts.append(f'`{w2_col}`=%s')
        vals.append(v_w2)
    if w3_col:
        set_parts.append(f'`{w3_col}`=%s')
        vals.append(v_w3)
    vals.append(row_id)

    sql = f'UPDATE base_operation_kpi_2026 SET {", ".join(set_parts)} WHERE id=%s'
    cur.execute(sql, vals)
    update_count += 1

conn.commit()
cur.close()
conn.close()

print(f'\n=== 完成：更新 {update_count} 行，跳过 {skip_count} 行 ===')
