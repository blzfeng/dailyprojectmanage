"""
Rebuild qjy_sheet_01 from F:\zhibiao.xlsx (Sheet1).
Row 1 = headers (with display overrides), data from Row 3 onwards (skip duplicate Row 2).
"""
import pymysql, json, re, openpyxl
import datetime as dt

EXCEL_FILE = r'F:\zhibiao.xlsx'
PAGE_KEY   = 'quality-qjy-1'
TABLE_NAME = 'qjy_sheet_01'

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)

# Clean display names for specific column indices (overrides raw header)
DISPLAY_OVERRIDES = {
    2:  '子指标',
    4:  '年目标',
    5:  '年月目标',
    10: '年累计',
    12: '周1',
    13: '周2',
    14: '周3',
    15: '周4',
    19: '周得分',
}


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


def main():
    wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)
    ws = wb['Sheet1']

    # Row 1 → raw headers
    raw = [cell.value for cell in ws[1]]
    n_cols = len(raw)

    # Build display headers (clean names)
    display_headers = []
    for i, h in enumerate(raw):
        if i in DISPLAY_OVERRIDES:
            display_headers.append(DISPLAY_OVERRIDES[i])
        elif h is not None:
            cleaned = re.sub(r'[\n\r\t ]+', ' ', str(h)).strip()
            display_headers.append(cleaned)
        else:
            display_headers.append('')

    # Build MySQL column names from display headers
    col_names = []
    used = set()
    for i, h in enumerate(display_headers):
        col = sanitize_col(h if h else None, i, used)
        used.add(col)
        col_names.append(col)

    print('Display headers:', display_headers)
    print('Column names:   ', col_names)

    conn = pymysql.connect(**DB_CONFIG)
    cur  = conn.cursor()

    # Drop & recreate table
    cur.execute(f'DROP TABLE IF EXISTS `{TABLE_NAME}`')
    col_defs = ['id INT AUTO_INCREMENT PRIMARY KEY']
    for col in col_names:
        col_defs.append(f'`{col}` TEXT')
    col_defs.append('updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    cur.execute(
        f'CREATE TABLE `{TABLE_NAME}` (\n  ' +
        ',\n  '.join(col_defs) +
        '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC'
    )

    # Insert from Row 3 (index 3, skip duplicate Row 2)
    placeholders = ', '.join(['%s'] * n_cols)
    insert_sql = (
        f'INSERT INTO `{TABLE_NAME}` (' +
        ', '.join(f'`{c}`' for c in col_names) +
        f') VALUES ({placeholders})'
    )
    inserted = 0
    for row_vals in ws.iter_rows(min_row=3, values_only=True):
        if all(v is None for v in row_vals):
            continue
        vals = [safe_cell(v) for v in row_vals[:n_cols]]
        while len(vals) < n_cols:
            vals.append('')
        cur.execute(insert_sql, vals)
        inserted += 1

    conn.commit()
    print(f'Inserted {inserted} rows into {TABLE_NAME}')

    # Update quality_page_config
    cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', (PAGE_KEY,))
    cur.execute(
        'INSERT INTO quality_page_config (page_key, table_name, sheet_name, column_headers, column_names) '
        'VALUES (%s, %s, %s, %s, %s)',
        (PAGE_KEY, TABLE_NAME, '指标',
         json.dumps(display_headers, ensure_ascii=False),
         json.dumps(col_names,       ensure_ascii=False))
    )
    conn.commit()
    print(f'Updated quality_page_config for {PAGE_KEY}')

    cur.close(); conn.close()


if __name__ == '__main__':
    main()
