"""
创建技术部2026年5月数据表并导入Excel数据
对应 2026技术部-5月-张杰.xlsx 中的6个主要Sheet
"""
import pymysql
import json
import math
import openpyxl
from datetime import datetime, timedelta

EXCEL_FILE = r'F:\BLZ-金牌工作\接口开发文件\2026技术部-5月-张杰.xlsx'

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)


def safe_cell(v):
    """将Excel单元格值安全转换为字符串"""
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
    if s.startswith('=DISPIMG'):
        return ''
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


def get_row(ws, row_num, max_col):
    """获取指定行的单元格值列表"""
    return [safe_cell(ws.cell(row_num, c).value) for c in range(1, max_col + 1)]


def main():
    print('Loading Excel file...')
    wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)
    ws = {name: wb[name] for name in wb.sheetnames}

    conn = pymysql.connect(**DB_CONFIG)
    cur = conn.cursor()

    # ================================================================
    # 1. 2026年指标 (只读展示)
    # ================================================================
    print('\n[1/6] 2026年指标')
    t1 = 'tech_may_2026_kpi'
    c1 = ['month_indicator', 'm1_2', 'm1_3', 'm1_4', 'm1_5', 'm1_6',
          'm1_7', 'm1_8', 'm1_9', 'm1_10', 'm1_11', 'm1_12', 'annual_total']
    h1 = ['月份/指标', '1-2月合并', '1-3月', '1-4月', '1-5月', '1-6月',
          '1-7月', '1-8月', '1-9月', '1-10月', '1-11月', '1-12月', '年度总合计']
    create_table(cur, conn, t1, c1)

    sheet1 = ws['2026年指标']
    rows1 = []
    for r in range(3, sheet1.max_row + 1):   # R1=表头行, R2=空, R3起为数据
        vals = get_row(sheet1, r, 13)
        if any(v for v in vals):
            rows1.append(vals)
    insert_rows(cur, conn, t1, c1, rows1)
    register_page(cur, conn, 'tech-may-2026-kpi', t1, '2026年指标', h1, c1)

    # ================================================================
    # 2. 回顾-指标完成
    # ================================================================
    print('\n[2/6] 回顾-指标完成')
    t2 = 'tech_may_review_kpi'
    c2 = ['project_group', 'indicator', 'ratio', 'target_26',
          'jan_status', 'feb_status', 'mar_status', 'apr_monthly',
          'jan_apr_monthly', 'cumulative_rate', 'completed_1',
          'monthly_rate', 'completed_2', 'difference']
    h2 = ['项目组', '指标', '占比', '26年目标', '1月现状', '2月现状',
          '3月现状', '4月当月值', '1-4月当月值', '累计达成率', '是否完成',
          '当月达成率', '是否完成(当月)', '差异']
    create_table(cur, conn, t2, c2)

    sheet2 = ws['回顾-指标完成']
    rows2 = []
    for r in range(3, sheet2.max_row + 1):   # R1=标题, R2=表头, R3起数据
        vals = get_row(sheet2, r, 14)
        # 跳过只有"合计"之类的总计行
        if not any(v for v in vals):
            continue
        non_empty = [v for v in vals if v]
        if len(non_empty) == 1 and non_empty[0] in ('合计', '小计'):
            continue
        rows2.append(vals)
    insert_rows(cur, conn, t2, c2, rows2)
    register_page(cur, conn, 'tech-may-review-kpi', t2, '回顾-指标完成', h2, c2)

    # ================================================================
    # 3. 分析及下阶段目标
    # ================================================================
    print('\n[3/6] 分析及下阶段目标')
    t3 = 'tech_may_analysis'
    c3 = ['department', 'indicator', 'jan_apr_status', 'difference',
          'data_analysis1', 'data_analysis2', 'next_stage_goal']
    h3 = ['部门', '指标', '1-4月现状', '差异', '数据分析1', '数据分析2', '下阶段目标']
    create_table(cur, conn, t3, c3)

    sheet3 = ws['分析及下阶段目标']
    rows3 = []
    for r in range(4, sheet3.max_row + 1):   # R1=标题, R2-R3=表头, R4起数据
        vals = get_row(sheet3, r, 7)
        if any(v for v in vals):
            rows3.append(vals)
    insert_rows(cur, conn, t3, c3, rows3)
    register_page(cur, conn, 'tech-may-analysis', t3, '分析及下阶段目标', h3, c3)

    # ================================================================
    # 4. 关键举措
    # ================================================================
    print('\n[4/6] 关键举措')
    t4 = 'tech_may_key_actions'
    c4 = ['seq_no', 'target_item', 'action_plan', 'result_req', 'responsible', 'complete_date']
    h4 = ['序号', '目标项', '行动计划', '成果要求', '责任人', '完成时间']
    create_table(cur, conn, t4, c4)

    sheet4 = ws['关键举措']
    rows4 = []
    for r in range(3, sheet4.max_row + 1):   # R1=标题, R2=表头, R3起数据
        vals = get_row(sheet4, r, 6)
        if any(v for v in vals):
            rows4.append(vals)
    insert_rows(cur, conn, t4, c4, rows4)
    register_page(cur, conn, 'tech-may-key-actions', t4, '关键举措', h4, c4)

    # ================================================================
    # 5. 沟通事项
    # ================================================================
    print('\n[5/6] 沟通事项')
    t5 = 'tech_may_communication'
    c5 = ['seq_no', 'topic_name', 'description', 'comm_dept', 'responsible', 'exp_date']
    h5 = ['序号', '沟通事项名称', '事项描述', '沟通部门', '负责人', '预计完成时间']
    create_table(cur, conn, t5, c5)

    sheet5 = ws['沟通事项']
    rows5 = []
    for r in range(3, sheet5.max_row + 1):   # R1=标题, R2=表头, R3起数据
        vals = get_row(sheet5, r, 6)
        if any(v for v in vals):
            rows5.append(vals)
    insert_rows(cur, conn, t5, c5, rows5)
    register_page(cur, conn, 'tech-may-communication', t5, '沟通事项', h5, c5)

    # ================================================================
    # 6. 部门指标得分趋势图
    # ================================================================
    print('\n[6/6] 部门指标得分趋势图')
    t6 = 'tech_may_score_trend'
    c6 = ['month_label', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11']
    h6 = ['月份', '1月得分', '2月得分', '3月得分', '4月得分', '5月得分',
          '6月得分', '7月份', '8月份', '9月份', '10月份', '11月份']
    create_table(cur, conn, t6, c6)

    sheet6 = ws['部门指标得分趋势图']
    rows6 = []
    for r in range(3, sheet6.max_row + 1):   # R1=标题, R2=表头, R3起数据
        vals = get_row(sheet6, r, 12)
        if any(v for v in vals):
            rows6.append(vals)
    insert_rows(cur, conn, t6, c6, rows6)
    register_page(cur, conn, 'tech-may-score-trend', t6, '部门指标得分趋势图', h6, c6)

    cur.close()
    conn.close()
    print('\n=== 全部完成 ===')
    print('已创建并注册以下页面:')
    pages = [
        ('tech-may-2026-kpi', '2026年指标'),
        ('tech-may-review-kpi', '回顾-指标完成'),
        ('tech-may-analysis', '分析及下阶段目标'),
        ('tech-may-key-actions', '关键举措'),
        ('tech-may-communication', '沟通事项'),
        ('tech-may-score-trend', '部门指标得分趋势图'),
    ]
    for pk, name in pages:
        print(f'  [{pk}] {name}')


if __name__ == '__main__':
    main()
