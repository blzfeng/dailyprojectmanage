"""
1. Rebuild qjy_sheet_03 from F:\pianchahefenxi.xlsx (Row1=headers, no data rows)
2. Create  qjy_sheet_04 from F:\goutongshixiang.xlsx (Row2=headers, data from Row3)
"""
import pymysql, json, re, openpyxl
import datetime as dt

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)


def sanitize_col(header, idx, used_names):
    val = str(header).strip() if header else ''
    val = re.sub(r'[\n\r\t]+', ' ', val).strip()
    if not val:
        base = f'col_{idx + 1}'
    else:
        base = re.sub(r'[^\w一-鿿]', '_', val, flags=re.UNICODE)
        base = re.sub(r'_+', '_', base).strip('_')
        if not base:
            base = f'col_{idx + 1}'
        if base[0].isdigit():
            base = 'v_' + base
    col = base
    n = 2
    while col in used_names:
        col = f'{base}_{n}'; n += 1
    return col


def safe_cell(v):
    if v is None:
        return ''
    if isinstance(v, (dt.datetime, dt.date)):
        return v.strftime('%Y-%m-%d')
    if isinstance(v, float):
        import math
        if math.isnan(v) or math.isinf(v):
            return ''
        return str(int(v)) if v == int(v) else str(v)
    s = str(v).strip()
    if s in ('#DIV/0!', '#N/A', '#VALUE!', '#REF!', '#NAME?', '#NULL!', '#NUM!'):
        return ''
    return s.replace('\n', ' ').replace('\r', '')


def build_and_load(conn, page_key, table_name, sheet_name,
                   excel_path, header_row, data_start_row, display_overrides=None):
    wb = openpyxl.load_workbook(excel_path, data_only=True)
    ws = wb.active

    raw = [cell.value for cell in ws[header_row]]
    # find rightmost non-None header
    last = -1
    for i, h in enumerate(raw):
        if h is not None and str(h).strip():
            last = i
    if last < 0:
        print(f'SKIP {table_name}: no headers')
        wb.close()
        return

    raw = raw[:last + 1]
    n_cols = len(raw)

    display_headers = []
    for i, h in enumerate(raw):
        if display_overrides and i in display_overrides:
            display_headers.append(display_overrides[i])
        elif h is not None:
            display_headers.append(re.sub(r'[\n\r\t ]+', ' ', str(h)).strip())
        else:
            display_headers.append('')

    col_names = []
    used = set()
    for i, h in enumerate(display_headers):
        col = sanitize_col(h if h else None, i, used)
        used.add(col)
        col_names.append(col)

    cur = conn.cursor()
    cur.execute(f'DROP TABLE IF EXISTS `{table_name}`')
    col_defs = ['id INT AUTO_INCREMENT PRIMARY KEY']
    for col in col_names:
        col_defs.append(f'`{col}` TEXT')
    col_defs.append('updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    cur.execute(
        f'CREATE TABLE `{table_name}` (\n  ' +
        ',\n  '.join(col_defs) +
        '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC'
    )

    placeholders = ', '.join(['%s'] * n_cols)
    insert_sql = (
        f'INSERT INTO `{table_name}` (' +
        ', '.join(f'`{c}`' for c in col_names) +
        f') VALUES ({placeholders})'
    )
    inserted = 0
    for row_vals in ws.iter_rows(min_row=data_start_row, values_only=True):
        if all(v is None for v in row_vals):
            continue
        vals = [safe_cell(v) for v in row_vals[:n_cols]]
        while len(vals) < n_cols:
            vals.append('')
        cur.execute(insert_sql, vals)
        inserted += 1

    conn.commit()
    print(f'CREATED {table_name} ({n_cols} cols, {inserted} rows) <- [{sheet_name}]')
    print(f'  headers: {display_headers}')

    cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', (page_key,))
    cur.execute(
        'INSERT INTO quality_page_config (page_key, table_name, sheet_name, column_headers, column_names) '
        'VALUES (%s, %s, %s, %s, %s)',
        (page_key, table_name, sheet_name,
         json.dumps(display_headers, ensure_ascii=False),
         json.dumps(col_names, ensure_ascii=False))
    )
    conn.commit()
    cur.close()
    wb.close()


def main():
    conn = pymysql.connect(**DB_CONFIG)

    # 1. Rebuild qjy_sheet_03 from pianchahefenxi.xlsx
    build_and_load(
        conn,
        page_key='quality-qjy-3',
        table_name='qjy_sheet_03',
        sheet_name='偏差分析及行动计划',
        excel_path=r'F:\pianchahefenxi.xlsx',
        header_row=1,
        data_start_row=2,
    )

    # 2. Create qjy_sheet_04 from goutongshixiang.xlsx
    build_and_load(
        conn,
        page_key='quality-qjy-4',
        table_name='qjy_sheet_04',
        sheet_name='沟通事项',
        excel_path=r'F:\goutongshixiang.xlsx',
        header_row=2,        # headers are in row 2
        data_start_row=3,    # data starts from row 3
    )

    conn.close()
    print('\nDone.')


if __name__ == '__main__':
    main()
