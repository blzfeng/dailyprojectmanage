"""
Create individual tables for each sheet in 基地品质周例会报告.xlsx.
Each sheet gets its own table with columns from row 1 headers.
Page keys: quality-meeting-1 through quality-meeting-N (skips sheets with no headers).
"""
import pymysql
import json
import re
import openpyxl

EXCEL_FILE = r'F:\BLZ-金牌工作\接口开发文件\基地品质周例会报告.xlsx'

DB_CONFIG = dict(
    host='172.16.5.124', port=3306,
    user='root', password='jpadmin123,./',
    database='akpisystemman', charset='utf8mb4',
)


def sanitize_col(header, idx, used_names):
    """Convert header to a valid MySQL column name, handling duplicates."""
    val = str(header).strip() if header is not None else ''
    # Normalize whitespace / newlines
    val = re.sub(r'[\n\r\t]+', ' ', val).strip()

    if not val:
        base = f'col_{idx + 1}'
    else:
        # Keep Chinese letters, alphanumeric, underscore; replace rest with _
        base = re.sub(r'[^\w一-鿿]', '_', val, flags=re.UNICODE)
        base = re.sub(r'_+', '_', base).strip('_')
        if not base:
            base = f'col_{idx + 1}'
        # Column name cannot start with a digit
        if base and base[0].isdigit():
            base = 'v_' + base

    col = base
    counter = 2
    while col in used_names:
        col = f'{base}_{counter}'
        counter += 1
    return col


def safe_cell(v):
    """Convert a cell value to a clean string."""
    if v is None:
        return ''
    if isinstance(v, float):
        import math
        if math.isnan(v) or math.isinf(v):
            return ''
        # Avoid scientific notation for large numbers
        if v == int(v):
            return str(int(v))
        return str(v)
    s = str(v).strip()
    # Excel error values
    if s in ('#DIV/0!', '#N/A', '#VALUE!', '#REF!', '#NAME?', '#NULL!', '#NUM!'):
        return ''
    s = s.replace('\n', ' ').replace('\r', '')
    return s


def main():
    wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)

    conn = pymysql.connect(**DB_CONFIG)
    cur = conn.cursor()

    # Ensure quality_page_config exists
    cur.execute('''
        CREATE TABLE IF NOT EXISTS quality_page_config (
            id INT AUTO_INCREMENT PRIMARY KEY,
            page_key VARCHAR(50) NOT NULL UNIQUE,
            table_name VARCHAR(100) NOT NULL,
            sheet_name VARCHAR(100) NOT NULL,
            column_headers JSON NOT NULL,
            column_names JSON NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_page_key (page_key)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ''')
    conn.commit()

    meeting_idx = 0
    created = []

    for sheet_name in wb.sheetnames:
        ws = wb[sheet_name]

        # Read row-1 headers (only non-None cells)
        raw_headers = [cell.value for cell in ws[1]]
        # Find rightmost non-None
        last_non_none = -1
        for i, h in enumerate(raw_headers):
            if h is not None and str(h).strip():
                last_non_none = i
        if last_non_none < 0:
            print(f'SKIP: [{sheet_name}] — no headers found')
            continue

        headers_raw = raw_headers[:last_non_none + 1]
        headers_display = [
            re.sub(r'[\n\r\t]+', ' ', str(h).strip()) if h is not None else ''
            for h in headers_raw
        ]

        # Build unique column names
        col_names = []
        used_names = set()
        for i, h in enumerate(headers_display):
            col = sanitize_col(h if h else None, i, used_names)
            used_names.add(col)
            col_names.append(col)

        meeting_idx += 1
        page_key = f'quality-meeting-{meeting_idx}'
        table_name = f'qmr_sheet_{meeting_idx:02d}'
        n_cols = len(col_names)

        # Drop and recreate table
        cur.execute(f'DROP TABLE IF EXISTS `{table_name}`')

        # For very wide tables (>50 cols) disable strict row-size checking
        if n_cols > 50:
            cur.execute("SET SESSION innodb_strict_mode=0")

        col_defs = ['id INT AUTO_INCREMENT PRIMARY KEY']
        for col in col_names:
            col_defs.append(f'`{col}` TEXT')
        col_defs.append(
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        )
        create_sql = (
            f'CREATE TABLE `{table_name}` (\n  ' +
            ',\n  '.join(col_defs) +
            '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
            ' ROW_FORMAT=DYNAMIC'
        )
        cur.execute(create_sql)

        if n_cols > 50:
            cur.execute("SET SESSION innodb_strict_mode=1")
        print(f'CREATED: {table_name} ({len(col_names)} cols) ← [{sheet_name}]')

        # Insert data rows (skip header row 1)
        placeholders = ', '.join(['%s'] * n_cols)
        insert_sql = (
            f'INSERT INTO `{table_name}` (' +
            ', '.join(f'`{c}`' for c in col_names) +
            f') VALUES ({placeholders})'
        )

        inserted = 0
        for row_vals in ws.iter_rows(min_row=2, values_only=True):
            # Skip completely empty rows
            if all(v is None for v in row_vals):
                continue
            vals = [safe_cell(v) for v in row_vals[:n_cols]]
            while len(vals) < n_cols:
                vals.append('')
            cur.execute(insert_sql, vals)
            inserted += 1

        conn.commit()
        print(f'         → {inserted} rows inserted')

        # Upsert page config
        cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', (page_key,))
        cur.execute(
            'INSERT INTO quality_page_config '
            '(page_key, table_name, sheet_name, column_headers, column_names) '
            'VALUES (%s, %s, %s, %s, %s)',
            (
                page_key, table_name, sheet_name,
                json.dumps(headers_display, ensure_ascii=False),
                json.dumps(col_names, ensure_ascii=False),
            )
        )
        conn.commit()

        created.append({
            'page_key': page_key,
            'table_name': table_name,
            'sheet_name': sheet_name,
            'cols': len(col_names),
            'rows': inserted,
        })

    cur.close()
    conn.close()

    print(f'\n=== Done: {len(created)} tables created ===')
    for t in created:
        print(f'  [{t["page_key"]}] {t["table_name"]} ← {t["sheet_name"]}'
              f'  ({t["rows"]} rows, {t["cols"]} cols)')

    return created


if __name__ == '__main__':
    main()
