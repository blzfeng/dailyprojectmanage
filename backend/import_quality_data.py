"""
Import Excel quality weekly data into MySQL.
Maps each sheet to a frontend page_key and stores headers + data as JSON.
"""
import openpyxl
import pymysql
import json
import sys

# Sheet name to page_key mapping (matches index.html sidebar items)
SHEET_PAGE_MAP = {
    '一次交验合格率': 'quality-weekly-1',
    '技术指标': 'quality-monthly',  # 月报
    'G9指标': 'quality-weekly-2',
    'G6门墙': 'quality-weekly-3',
    '大家装、返修、样柜指标': 'quality-weekly-4',
    '六大专项': 'quality-weekly-5',
    '加权值': 'quality-weekly-6',
    '厨柜零售': 'quality-weekly-7',
    '衣柜零售': 'quality-weekly-8',
    '木门零售': 'quality-weekly-9',
    '厨柜工程': 'quality-weekly-10',
    '衣柜工程': 'quality-weekly-11',
    '木门工程': 'quality-weekly-12',
    '精装批次': 'quality-weekly-13',
    '重做返修+检出率': 'quality-weekly-14',
    '试装': 'quality-weekly-15',
    '拆包': 'quality-weekly-16',
}

def safe_val(v):
    """Convert cell value to a clean format for JSON serialization."""
    if v is None:
        return ''
    if isinstance(v, (int, float)):
        # Handle special float values
        if isinstance(v, float):
            import math
            if math.isnan(v) or math.isinf(v):
                return ''
        return v
    s = str(v).strip()
    # Normalize Excel errors
    if s in ('#DIV/0!', '#N/A', '#VALUE!', '#REF!', '#NAME?', '#NULL!', '#NUM!'):
        return ''
    # Replace line breaks
    s = s.replace('\n', ' ').replace('\r', '')
    return s

def import_sheet(ws, sheet_name):
    """Extract headers and data rows from a worksheet."""
    headers = []
    data_rows = []

    # Determine the actual header row and data range
    # Walk through rows to find where the real data starts
    header_row_idx = None
    for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=min(10, ws.max_row), values_only=True), 1):
        vals = [safe_val(c) for c in row]
        # A header row typically has date patterns like "1.3-1.9" or general column labels
        date_count = sum(1 for v in vals if isinstance(v, str) and ('-' in v and any(c.isdigit() for c in v)))
        if date_count >= 3:
            header_row_idx = row_idx
            headers = vals
            break

    if header_row_idx is None:
        # Fallback: use row 2 as header if no date pattern found
        for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=min(5, ws.max_row), values_only=True), 1):
            vals = [safe_val(c) for c in row]
            non_empty = sum(1 for v in vals if v != '')
            if non_empty >= 3 and row_idx >= 2:
                header_row_idx = row_idx
                headers = vals
                break

    if not headers:
        # Last resort: use first row with most non-empty cells
        best_row = None
        best_count = 0
        for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=min(5, ws.max_row), values_only=True), 1):
            vals = [safe_val(c) for c in row]
            count = sum(1 for v in vals if v != '')
            if count > best_count:
                best_count = count
                best_row = row_idx
                headers = vals
        header_row_idx = best_row or 2

    # Clean headers - truncate to actual data width
    # Remove trailing empty headers
    while headers and headers[-1] == '':
        headers.pop()

    # Collect data rows (everything after headers)
    for row_idx, row in enumerate(ws.iter_rows(min_row=header_row_idx + 1, max_row=ws.max_row, values_only=True), header_row_idx + 1):
        vals = [safe_val(c) for c in row]
        # Truncate to header length
        vals = vals[:len(headers)]
        # Pad if shorter
        while len(vals) < len(headers):
            vals.append('')
        # Skip completely empty rows
        non_empty = [v for v in vals if v != '']
        if not non_empty:
            continue
        data_rows.append(vals)

    return headers, data_rows

def main():
    excel_path = r'F:\BLZ-金牌工作\接口开发文件\2026品质周报5月第1周.xlsx'

    print(f'Loading Excel: {excel_path}')
    wb = openpyxl.load_workbook(excel_path, data_only=True)

    print(f'Found {len(wb.sheetnames)} sheets')

    # Connect to MySQL
    conn = pymysql.connect(
        host='172.16.5.124', port=3306,
        user='root', password='jpadmin123,./',
        database='akpisystemman', charset='utf8mb4'
    )
    cur = conn.cursor()

    # Clear existing data
    cur.execute('DELETE FROM quality_weekly')

    imported = 0
    skipped = 0

    for sheet_name in wb.sheetnames:
        if sheet_name not in SHEET_PAGE_MAP:
            print(f'WARNING: No mapping for sheet "{sheet_name}", skipping')
            skipped += 1
            continue

        page_key = SHEET_PAGE_MAP[sheet_name]
        ws = wb[sheet_name]

        print(f'Processing: {sheet_name} -> {page_key} (rows={ws.max_row}, cols={ws.max_column})')

        headers, data_rows = import_sheet(ws, sheet_name)

        headers_json = json.dumps(headers, ensure_ascii=False)
        data_json = json.dumps(data_rows, ensure_ascii=False)

        # Use INSERT ... ON DUPLICATE KEY UPDATE
        cur.execute('''
            INSERT INTO quality_weekly (page_key, sheet_name, table_headers, table_data)
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                sheet_name = VALUES(sheet_name),
                table_headers = VALUES(table_headers),
                table_data = VALUES(table_data)
        ''', (page_key, sheet_name, headers_json, data_json))

        imported += 1
        print(f'  Headers: {len(headers)} columns, Data rows: {len(data_rows)}')

    conn.commit()
    cur.close()
    conn.close()

    print(f'\nDone! Imported {imported} sheets, skipped {skipped}')
    wb.close()

if __name__ == '__main__':
    main()
