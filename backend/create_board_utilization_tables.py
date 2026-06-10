"""
创建板材利用率数据表并导入Excel数据
对应 F:/BLZ-金牌工作/接口开发文件/板材利用率系统_新.xlsx 中的2个Sheet：
  1. 利用率指标  -> board_utilization_status  (page_key: board-utilization-status)
  2. 退库指标    -> board_return_kpi           (page_key: board-return-kpi)
"""
import pymysql
import json
import math
import openpyxl
from datetime import datetime, timedelta

EXCEL_FILE = r'F:\BLZ-金牌工作\接口开发文件\板材利用率系统_新.xlsx'

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)


def safe_cell(v):
    if v is None:
        return ''
    if isinstance(v, datetime):
        return v.strftime('%Y-%m-%d')
    if isinstance(v, float):
        if math.isnan(v) or math.isinf(v):
            return ''
        if 40000 <= v <= 50000:
            dt = datetime(1899, 12, 30) + timedelta(days=int(v))
            return dt.strftime('%Y-%m-%d')
        if v == int(v):
            return str(int(v))
        return str(round(v, 8)).rstrip('0').rstrip('.')
    if isinstance(v, int):
        if 40000 <= v <= 50000:
            dt = datetime(1899, 12, 30) + timedelta(days=v)
            return dt.strftime('%Y-%m-%d')
        return str(v)
    s = str(v).strip()
    if s in ('#DIV/0!', '#N/A', '#VALUE!', '#REF!', '#NAME?', '#NULL!', '#NUM!'):
        return ''
    return s


def create_table(cur, conn, table_name, col_names):
    cur.execute(f'DROP TABLE IF EXISTS `{table_name}`')
    cols = ['id INT AUTO_INCREMENT PRIMARY KEY']
    for col in col_names:
        cols.append(f'`{col}` TEXT')
    cols.append('updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    sql = ('CREATE TABLE `' + table_name + '` (\n  ' +
           ',\n  '.join(cols) +
           '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC')
    cur.execute(sql)
    conn.commit()
    print(f'  CREATED table: {table_name}')


def register_page(cur, conn, page_key, table_name, sheet_name, display_headers, col_names):
    cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', (page_key,))
    cur.execute(
        'INSERT INTO quality_page_config '
        '(page_key, table_name, sheet_name, column_headers, column_names) '
        'VALUES (%s, %s, %s, %s, %s)',
        (page_key, table_name, sheet_name,
         json.dumps(display_headers, ensure_ascii=False),
         json.dumps(col_names, ensure_ascii=False))
    )
    conn.commit()
    print(f'  REGISTERED page_key: {page_key}')


def insert_rows(cur, conn, table_name, col_names, rows):
    if not rows:
        print(f'  No rows to insert into {table_name}')
        return
    placeholders = ', '.join(['%s'] * len(col_names))
    sql = ('INSERT INTO `' + table_name + '` (' +
           ', '.join(f'`{c}`' for c in col_names) +
           ') VALUES (' + placeholders + ')')
    for row_vals in rows:
        cur.execute(sql, row_vals)
    conn.commit()
    print(f'  INSERTED {len(rows)} rows into {table_name}')


def get_row(ws, row_num, col_indices):
    """获取指定行的指定列单元格值列表 (col_indices为1-based列号列表)"""
    return [safe_cell(ws.cell(row_num, c).value) for c in col_indices]


def main():
    print('Loading Excel file...')
    wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)
    sheets = {name: wb[name] for name in wb.sheetnames}
    print(f'Found sheets: {list(sheets.keys())}')

    conn = pymysql.connect(**DB_CONFIG)
    cur = conn.cursor()

    # ================================================================
    # 1. 利用率指标 (前端页面名: 26年1-12月现状)
    #    Excel结构：
    #      Row 1: 标题行 "利用率指标"
    #      Row 2: 表头  类别 5月目标 5月第1周 5月第2周 环比
    #      Row 3+: 数据行
    #    所有列可编辑，支持新增/删除列
    # ================================================================
    sheet_name_1 = '利用率指标'
    print(f'\n[1/2] {sheet_name_1}')
    t1 = 'board_utilization_status'
    c1 = ['lei_bie', 'wu_y_target', 'wu_y_w1', 'wu_y_w2', 'huan_bi']
    h1 = ['类别', '5月目标', '5月第1周', '5月第2周', '环比']
    create_table(cur, conn, t1, c1)

    ws1 = sheets[sheet_name_1]
    rows1 = []
    for r in range(3, ws1.max_row + 1):   # 第1行标题，第2行表头，从第3行读数据
        vals = get_row(ws1, r, [1, 2, 3, 4, 5])  # 列A-E
        if any(v for v in vals):
            rows1.append(vals)
    insert_rows(cur, conn, t1, c1, rows1)
    register_page(cur, conn, 'board-utilization-status', t1, sheet_name_1, h1, c1)

    # ================================================================
    # 2. 退库指标
    #    Excel结构：
    #      Row 1: 标题行 "5月退库完成情况"
    #      Row 2: 表头  课室 月退库目标 5月第1周退库 ... 考核情况
    #      Row 3+: 数据行
    #    所有列可编辑，支持新增/删除列
    # ================================================================
    sheet_name_2 = '退库指标'
    print(f'\n[2/2] {sheet_name_2}')
    t2 = 'board_return_kpi'
    c2 = ['ke_shi', 'yue_tui_ku', 'w1_tui_ku', 'w2_tui_ku',
          'w3_tui_ku', 'w4_tui_ku', 'ze_ren_ren',
          'zhou_chao_hao', 'zhou_tui_ku', 'lian_xu_wei_da', 'kao_he']
    h2 = ['课室', '月退库目标', '5月第1周退库', '5月第2周退库',
          '5月第3周退库', '5月第4周退库', '责任人',
          '本周超耗完成', '本周退库完成', '连续两周未达标', '考核情况']
    create_table(cur, conn, t2, c2)

    ws2 = sheets[sheet_name_2]
    rows2 = []
    for r in range(3, ws2.max_row + 1):   # 第1行标题，第2行表头，从第3行读数据
        vals = get_row(ws2, r, list(range(1, 12)))  # 列A-K（11列）
        if any(v for v in vals):
            rows2.append(vals)
    insert_rows(cur, conn, t2, c2, rows2)
    register_page(cur, conn, 'board-return-kpi', t2, sheet_name_2, h2, c2)

    # 清理已废弃的奖惩机制配置
    cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', ('board-reward-mechanism',))
    conn.commit()
    print('\n  已清除 board-reward-mechanism 页配置（如存在）')

    cur.close()
    conn.close()
    print('\n=== 全部完成 ===')
    pages = [
        ('board-utilization-status', '26年1-12月现状 (利用率指标)', '所有列可编辑，支持新增/删除列'),
        ('board-return-kpi',         '退库指标',                   '所有列可编辑，支持新增/删除列'),
    ]
    for pk, name, note in pages:
        print(f'  [{pk}] {name} — {note}')


if __name__ == '__main__':
    main()
