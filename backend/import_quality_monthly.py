"""
Import Excel quality monthly report data into MySQL.
Tables created:
  quality_monthly_sheets  - sheet metadata (merge ranges, cross refs)
  quality_monthly_cells   - all cell data across all sheets
"""
import sys, json, re
sys.stdout.reconfigure(encoding='utf-8')

import mysql.connector
import openpyxl

EXCEL_PATH = 'F:/BLZ-金牌工作/接口开发文件/2026 品质月报-5月.xlsx'

DB_CONFIG = {
    'host':     '172.16.5.124',
    'port':     3306,
    'user':     'root',
    'password': 'jpadmin123,./',
    'database': 'akpisystemman',
    'charset':  'utf8mb4',
}

# Sheet name → page key mapping (20 sheets)
SHEET_KEY_MAP = {
    '一次交验合格率':       'qmonthly-s1',
    '一次安装异常率（新）': 'qmonthly-s2',
    'G9指标':              'qmonthly-s3',
    '六大专项':             'qmonthly-s4',
    '技术指标':             'qmonthly-s5',
    'G6门墙':              'qmonthly-s6',
    '大家装、返修、样柜指标': 'qmonthly-s7',
    '厨柜零售':             'qmonthly-s8',
    '衣柜零售':             'qmonthly-s9',
    '木门零售':             'qmonthly-s10',
    '厨柜工程':             'qmonthly-s11',
    '衣柜工程':             'qmonthly-s12',
    '木门工程':             'qmonthly-s13',
    '加权值':               'qmonthly-s14',
    '重做返修':             'qmonthly-s15',
    '精装批次':             'qmonthly-s16',
    '装企':                'qmonthly-s17',
    '批量指标':             'qmonthly-s18',
    '拆包':                'qmonthly-s19',
    '试装':                'qmonthly-s20',
}

DISPLAY_ORDER = {
    'qmonthly-s1': 1,  'qmonthly-s2': 2,  'qmonthly-s3': 3,
    'qmonthly-s4': 4,  'qmonthly-s5': 5,  'qmonthly-s6': 6,
    'qmonthly-s7': 7,  'qmonthly-s8': 8,  'qmonthly-s9': 9,
    'qmonthly-s10': 10,'qmonthly-s11': 11,'qmonthly-s12': 12,
    'qmonthly-s13': 13,'qmonthly-s14': 14,'qmonthly-s15': 15,
    'qmonthly-s16': 16,'qmonthly-s17': 17,'qmonthly-s18': 18,
    'qmonthly-s19': 19,'qmonthly-s20': 20,
}

CREATE_SHEETS_TABLE = """
CREATE TABLE IF NOT EXISTS quality_monthly_sheets (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    sheet_key    VARCHAR(100) NOT NULL UNIQUE,
    sheet_name   VARCHAR(200),
    max_row      INT DEFAULT 0,
    max_col      INT DEFAULT 0,
    merge_ranges JSON,
    cross_ref_sheets JSON,
    display_order INT DEFAULT 0,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
"""

CREATE_CELLS_TABLE = """
CREATE TABLE IF NOT EXISTS quality_monthly_cells (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    sheet_key    VARCHAR(100) NOT NULL,
    row_idx      INT NOT NULL,
    col_idx      INT NOT NULL,
    value        TEXT,
    is_formula   TINYINT(1) DEFAULT 0,
    formula_text TEXT,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cell (sheet_key, row_idx, col_idx),
    INDEX idx_sheet (sheet_key)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
"""

def detect_cross_refs(ws):
    refs = set()
    pattern = re.compile(r"'([^']+)'!")
    for row in ws.iter_rows():
        for cell in row:
            if cell.value and isinstance(cell.value, str) and cell.value.startswith('='):
                for m in pattern.finditer(cell.value):
                    refs.add(m.group(1))
    return sorted(list(refs))

def get_merge_ranges(ws):
    return [str(m) for m in ws.merged_cells.ranges]

def cell_value_str(val):
    if val is None:
        return None
    if isinstance(val, bool):
        return '1' if val else '0'
    if isinstance(val, (int, float)):
        # format numbers nicely - avoid floating point artifacts
        if isinstance(val, float):
            # round to 15 significant digits
            return str(val)
        return str(val)
    return str(val)

def main():
    print("Loading Excel file (formulas)...")
    wb_formulas = openpyxl.load_workbook(EXCEL_PATH, data_only=False)
    print("Loading Excel file (computed values)...")
    wb_values   = openpyxl.load_workbook(EXCEL_PATH, data_only=True)

    print("Connecting to MySQL...")
    conn = mysql.connector.connect(**DB_CONFIG)
    cur  = conn.cursor()

    # Create tables
    print("Creating tables...")
    cur.execute(CREATE_SHEETS_TABLE)
    cur.execute(CREATE_CELLS_TABLE)
    conn.commit()

    # Delete existing data (re-import)
    cur.execute("DELETE FROM quality_monthly_cells WHERE sheet_key LIKE 'qmonthly-%'")
    cur.execute("DELETE FROM quality_monthly_sheets WHERE sheet_key LIKE 'qmonthly-%'")
    conn.commit()

    total_cells = 0

    for sheet_name, sheet_key in SHEET_KEY_MAP.items():
        if sheet_name not in wb_formulas.sheetnames:
            print(f"  SKIP (not found): {sheet_name}")
            continue

        ws_f = wb_formulas[sheet_name]
        ws_v = wb_values[sheet_name]

        max_row = ws_f.max_row
        max_col = ws_f.max_column
        merges  = get_merge_ranges(ws_f)
        cross   = detect_cross_refs(ws_f)
        order   = DISPLAY_ORDER.get(sheet_key, 99)

        print(f"  Sheet: {sheet_name} ({sheet_key}) {max_row}x{max_col} "
              f"merges={len(merges)} cross={cross}")

        # Insert sheet config
        cur.execute("""
            INSERT INTO quality_monthly_sheets
              (sheet_key, sheet_name, max_row, max_col, merge_ranges, cross_ref_sheets, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            sheet_key, sheet_name, max_row, max_col,
            json.dumps(merges, ensure_ascii=False),
            json.dumps(cross, ensure_ascii=False),
            order
        ))

        # Prepare batch insert for cells
        batch = []
        for row_idx, row in enumerate(ws_f.iter_rows(min_row=1, max_row=max_row, max_col=max_col), start=1):
            for col_idx, cell_f in enumerate(row, start=1):
                cell_v = ws_v.cell(row=row_idx, column=col_idx)

                f_val = cell_f.value
                v_val = cell_v.value

                is_formula = 0
                formula_text = None
                value = None

                if f_val is not None:
                    if isinstance(f_val, str) and f_val.startswith('='):
                        is_formula = 1
                        formula_text = f_val
                        # Use cached computed value
                        value = cell_value_str(v_val)
                    else:
                        value = cell_value_str(f_val)

                if value is not None or is_formula:
                    batch.append((sheet_key, row_idx, col_idx, value, is_formula, formula_text))

        # Batch insert
        if batch:
            cur.executemany("""
                INSERT INTO quality_monthly_cells
                  (sheet_key, row_idx, col_idx, value, is_formula, formula_text)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                  value=VALUES(value), is_formula=VALUES(is_formula),
                  formula_text=VALUES(formula_text)
            """, batch)
            total_cells += len(batch)

        conn.commit()
        print(f"    → {len(batch)} cells imported")

    cur.close()
    conn.close()
    print(f"\nDone! Total cells imported: {total_cells}")

if __name__ == '__main__':
    main()
