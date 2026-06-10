"""
薪资汇总表 - MySQL tables creation and data seeding script
Creates 8 tables corresponding to the 8 sheets in 薪资汇总表.xlsx
"""
import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import openpyxl
import mysql.connector

# DB config
DB = dict(host='172.16.5.124', port=3306, database='akpisystemman',
          user='root', password='jpadmin123,./', charset='utf8mb4')

conn = mysql.connector.connect(**DB)
cur = conn.cursor()

def ex(sql, params=None):
    if params:
        cur.execute(sql, params)
    else:
        cur.execute(sql)

# ─── Create tables ────────────────────────────────────────────────────────────

# 1. 人力成本
ex("""CREATE TABLE IF NOT EXISTS salary_summary_renlichi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  row_seq INT,
  dept VARCHAR(100),
  person_count DECIMAL(14,4),
  cost_2025 DECIMAL(16,4),
  rush_fee DECIMAL(16,4),
  sbu_div DECIMAL(16,4),
  adj DECIMAL(16,4),
  first_opt_i DECIMAL(16,4),
  year_bonus_2025 DECIMAL(16,4),
  xlookup_aa DECIMAL(16,4),
  xlookup_ab DECIMAL(16,4),
  xlookup_ac DECIMAL(16,4),
  xlookup_ad DECIMAL(16,4),
  ann_salary_1 DECIMAL(16,4),
  ann_salary_2 DECIMAL(16,4),
  ann_salary_3 DECIMAL(16,4),
  ann_salary_4 DECIMAL(16,4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 2. 25年工资明细
ex("""CREATE TABLE IF NOT EXISTS salary_summary_25detail (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `year_month` VARCHAR(50),
  `entry_date` VARCHAR(50),
  `dept` VARCHAR(100),
  `emp_type` VARCHAR(50),
  `section` VARCHAR(100),
  `position_name` VARCHAR(100),
  `status` VARCHAR(20),
  `emp_no` VARCHAR(50),
  `id_no` VARCHAR(50),
  `name` VARCHAR(100),
  `pre_fund` DECIMAL(12,4),
  `payable_salary` DECIMAL(12,4),
  `ins_supplement` DECIMAL(12,4),
  `comp_insurance` DECIMAL(12,4),
  `comp_fund` DECIMAL(12,4),
  `remarks` TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 3. 透视
ex("""CREATE TABLE IF NOT EXISTS salary_summary_pivot (
  id INT AUTO_INCREMENT PRIMARY KEY,
  row_seq INT,
  col_a VARCHAR(200),
  col_b VARCHAR(200),
  col_c DECIMAL(16,4),
  col_d DECIMAL(16,4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 4. 年终奖
ex("""CREATE TABLE IF NOT EXISTS salary_summary_year_bonus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seq_no INT,
  entry_date VARCHAR(50),
  dept VARCHAR(100),
  emp_type VARCHAR(50),
  section VARCHAR(100),
  position_name VARCHAR(100),
  status VARCHAR(20),
  emp_no VARCHAR(50),
  id_no VARCHAR(50),
  name VARCHAR(100),
  payable_salary DECIMAL(12,4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 5. 26年工资明细
ex("""CREATE TABLE IF NOT EXISTS salary_summary_26detail (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `year_month` VARCHAR(50),
  `entry_date` VARCHAR(50),
  `dept` VARCHAR(100),
  `emp_type` VARCHAR(50),
  `section` VARCHAR(100),
  `position_name` VARCHAR(100),
  `status` VARCHAR(20),
  `emp_no` VARCHAR(50),
  `id_no` VARCHAR(50),
  `name` VARCHAR(100),
  `pre_fund` DECIMAL(12,4),
  `payable_salary` DECIMAL(12,4),
  `emp_type2` VARCHAR(50),
  `ins_supplement` DECIMAL(12,4),
  `comp_insurance` DECIMAL(12,4),
  `comp_fund` DECIMAL(12,4),
  `dividend` DECIMAL(12,4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 6. SBU
ex("""CREATE TABLE IF NOT EXISTS salary_summary_sbu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  emp_no VARCHAR(50),
  name VARCHAR(100),
  amount DECIMAL(14,4),
  section VARCHAR(100),
  emp_type VARCHAR(50),
  dept VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 7. 加急费
ex("""CREATE TABLE IF NOT EXISTS salary_summary_rush_fee (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section VARCHAR(100),
  name VARCHAR(100),
  emp_no VARCHAR(50),
  review_date VARCHAR(50),
  bonus_item VARCHAR(200),
  amount DECIMAL(14,4),
  emp_type VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

# 8. 26年分红
ex("""CREATE TABLE IF NOT EXISTS salary_summary_26dividend (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  emp_no VARCHAR(50),
  amount DECIMAL(14,4),
  dept VARCHAR(100),
  section VARCHAR(100),
  emp_type VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""")

conn.commit()
print("Tables created.")

# ─── Helpers ─────────────────────────────────────────────────────────────────

def num(v, default=None):
    """Convert to float or return default."""
    if v is None:
        return default
    try:
        f = float(v)
        return f
    except Exception:
        return default

def txt(v, default=None):
    """Convert to string or return default."""
    if v is None:
        return default
    s = str(v).strip()
    return s if s and s not in ('#N/A', '#REF!', '#VALUE!', '#DIV/0!') else default

# ─── Load Excel ───────────────────────────────────────────────────────────────

wb = openpyxl.load_workbook('D:/薪资汇总表.xlsx', data_only=False)

# ─── 1. 人力成本 ─────────────────────────────────────────────────────────────
print("Seeding 人力成本...")
ws = wb['人力成本']
# Check if already seeded
cur.execute("SELECT COUNT(*) FROM salary_summary_renlichi")
if cur.fetchone()[0] == 0:
    renlichi_data = {
        # row_seq: {rush_fee(E), sbu_div(F), year_bonus_2025(Q)}
        1: {'E': 10520.622, 'F': 12199.72, 'Q': 16018},
        2: {'E': 3493.882,  'F': 20410.48, 'Q': 8562},
        3: {'E': 16917.411, 'F': 15302.95, 'Q': 19159},
        4: {'E': 13736,     'F': 29829.24, 'Q': 29582},
        5: {'E': 10520.622, 'F': 15150.12, 'Q': 31297},
        6: {'E': 33054.992, 'F': 14962.88, 'Q': 36650},
        7: {'E': 1156,      'F': 30860.16, 'Q': 10699},
        8: {'E': 40525.6,   'F': 28538,    'Q': 12575},
        9: {'E': 16316.4,   'F': 57331.87, 'Q': 19119},
        10:{'E': 2963,      'F': 8286.17,  'Q': 11911},
        11:{'E': 11689.58,  'F': 6333.21,  'Q': 6217},
        12:{'E': 5780,      'F': 49855.92, 'Q': 23740},
    }
    for seq in range(1, 13):
        d = renlichi_data.get(seq, {})
        cur.execute("""INSERT INTO salary_summary_renlichi
          (row_seq, dept, person_count, cost_2025, rush_fee, sbu_div, adj,
           first_opt_i, year_bonus_2025, xlookup_aa, xlookup_ab, xlookup_ac,
           xlookup_ad, ann_salary_1, ann_salary_2, ann_salary_3, ann_salary_4)
          VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
          (seq, None, None, None,
           d.get('E'), d.get('F'), None, None, d.get('Q'),
           1, 1, 1, 1, 1, 1, 1, 1))
    conn.commit()
    print("  人力成本: 12 rows inserted")
else:
    print("  人力成本: already has data, skipped")

# ─── 2. 25年工资明细 ──────────────────────────────────────────────────────────
print("Seeding 25年工资明细...")
cur.execute("SELECT COUNT(*) FROM salary_summary_25detail")
if cur.fetchone()[0] == 0:
    ws25 = wb['25年工资明细']
    rows_inserted = 0
    batch = []
    for row in ws25.iter_rows(min_row=2):
        cells = {c.column_letter: c for c in row if c.value is not None}
        # Only insert rows that have at least N column value
        if not cells:
            continue
        n_val = None
        if 'N' in cells and cells['N'].data_type == 'n':
            n_val = cells['N'].value
        batch.append((
            txt(cells['A'].value if 'A' in cells else None),
            txt(cells['B'].value if 'B' in cells else None),
            txt(cells['C'].value if 'C' in cells else None),
            txt(cells['D'].value if 'D' in cells else None),
            txt(cells['E'].value if 'E' in cells else None),
            txt(cells['F'].value if 'F' in cells else None),
            txt(cells['G'].value if 'G' in cells else None),
            txt(cells['H'].value if 'H' in cells else None),
            txt(cells['I'].value if 'I' in cells else None),
            txt(cells['J'].value if 'J' in cells else None),
            num(cells['K'].value if 'K' in cells else None),
            num(cells['L'].value if 'L' in cells else None),
            num(cells['M'].value if 'M' in cells else None),
            n_val,
            num(cells['O'].value if 'O' in cells else None),
            txt(cells['R'].value if 'R' in cells else None),
        ))
        rows_inserted += 1
        if len(batch) >= 500:
            cur.executemany("""INSERT INTO salary_summary_25detail
              (`year_month`,`entry_date`,`dept`,`emp_type`,`section`,`position_name`,`status`,
               `emp_no`,`id_no`,`name`,`pre_fund`,`payable_salary`,`ins_supplement`,
               `comp_insurance`,`comp_fund`,`remarks`) VALUES
              (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""", batch)
            batch = []
    if batch:
        cur.executemany("""INSERT INTO salary_summary_25detail
          (`year_month`,`entry_date`,`dept`,`emp_type`,`section`,`position_name`,`status`,
           `emp_no`,`id_no`,`name`,`pre_fund`,`payable_salary`,`ins_supplement`,
           `comp_insurance`,`comp_fund`,`remarks`) VALUES
          (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""", batch)
    conn.commit()
    print("  25年工资明细: %d rows inserted" % rows_inserted)
else:
    print("  25年工资明细: already has data, skipped")

# ─── 3. 透视 ─────────────────────────────────────────────────────────────────
print("Seeding 透视...")
cur.execute("SELECT COUNT(*) FROM salary_summary_pivot")
if cur.fetchone()[0] == 0:
    pivot_rows = [
        (1, '(空白)', '5795031.51', None, 179),
        (2, '总计',   '5795031.51', None, 76),
        (3, None, None, None, 877),
        (4, None, None, None, 393),
        (5, None, None, None, 360),
        (6, None, None, None, 876),
        (7, None, None, None, 124),
        (8, None, None, None, 132),
        (9, None, None, None, 160),
        (10, None, None, None, 121),
        (11, None, None, None, 1208),
        (12, None, None, None, 271),
        (13, None, None, None, 245),
        (14, None, None, None, None),  # =145/10 formula row
    ]
    for (seq, a, b, c, d) in pivot_rows:
        cur.execute("""INSERT INTO salary_summary_pivot (row_seq,col_a,col_b,col_c,col_d)
          VALUES (%s,%s,%s,%s,%s)""", (seq, a, b, c, d))
    conn.commit()
    print("  透视: 14 rows inserted")
else:
    print("  透视: already has data, skipped")

# ─── 4. 年终奖 ────────────────────────────────────────────────────────────────
print("Seeding 年终奖...")
cur.execute("SELECT COUNT(*) FROM salary_summary_year_bonus")
cnt = cur.fetchone()[0]
if cnt == 0:
    # No actual data rows in the sheet, just create empty table
    conn.commit()
    print("  年终奖: no data rows (163 rows empty in Excel), table ready")
else:
    print("  年终奖: already has data, skipped")

# ─── 5. 26年工资明细 ──────────────────────────────────────────────────────────
print("Seeding 26年工资明细...")
cur.execute("SELECT COUNT(*) FROM salary_summary_26detail")
if cur.fetchone()[0] == 0:
    ws26 = wb['26年工资明细']
    rows_inserted = 0
    batch = []
    for row in ws26.iter_rows(min_row=2):
        cells = {c.column_letter: c for c in row if c.value is not None and c.data_type != 'f'}
        formula_cells = {c.column_letter: c for c in row if c.value is not None and c.data_type == 'f'}
        if not cells and not formula_cells:
            continue
        def gv(col):
            return cells[col].value if col in cells else None
        batch.append((
            txt(gv('A')), txt(gv('B')), txt(gv('C')), txt(gv('D')),
            txt(gv('E')), txt(gv('F')), txt(gv('G')), txt(gv('H')),
            txt(gv('I')), txt(gv('J')),
            num(gv('K')), num(gv('L')),
            txt(gv('M')),
            num(gv('N')), num(gv('O')), num(gv('P')), num(gv('R')),
        ))
        rows_inserted += 1
        if len(batch) >= 500:
            cur.executemany("""INSERT INTO salary_summary_26detail
              (`year_month`,`entry_date`,`dept`,`emp_type`,`section`,`position_name`,`status`,
               `emp_no`,`id_no`,`name`,`pre_fund`,`payable_salary`,`emp_type2`,
               `ins_supplement`,`comp_insurance`,`comp_fund`,`dividend`) VALUES
              (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""", batch)
            batch = []
    if batch:
        cur.executemany("""INSERT INTO salary_summary_26detail
          (`year_month`,`entry_date`,`dept`,`emp_type`,`section`,`position_name`,`status`,
           `emp_no`,`id_no`,`name`,`pre_fund`,`payable_salary`,`emp_type2`,
           `ins_supplement`,`comp_insurance`,`comp_fund`,`dividend`) VALUES
          (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""", batch)
    conn.commit()
    print("  26年工资明细: %d rows inserted" % rows_inserted)
else:
    print("  26年工资明细: already has data, skipped")

# ─── 6. SBU ──────────────────────────────────────────────────────────────────
print("Seeding SBU...")
cur.execute("SELECT COUNT(*) FROM salary_summary_sbu")
if cur.fetchone()[0] == 0:
    ws_sbu = wb['SBU']
    rows_inserted = 0
    for row in ws_sbu.iter_rows(min_row=2):
        cells = {}
        for c in row:
            if c.value is not None and c.data_type != 'e':
                cells[c.column_letter] = c.value
        if not cells:
            continue
        cur.execute("""INSERT INTO salary_summary_sbu
          (emp_no,name,amount,section,emp_type,dept) VALUES
          (%s,%s,%s,%s,%s,%s)""", (
            txt(cells.get('A')), txt(cells.get('B')),
            num(cells.get('C')),
            txt(cells.get('D')), txt(cells.get('E')), txt(cells.get('F')),
        ))
        rows_inserted += 1
    conn.commit()
    print("  SBU: %d rows inserted" % rows_inserted)
else:
    print("  SBU: already has data, skipped")

# ─── 7. 加急费 ────────────────────────────────────────────────────────────────
print("Seeding 加急费...")
cur.execute("SELECT COUNT(*) FROM salary_summary_rush_fee")
if cur.fetchone()[0] == 0:
    ws_rush = wb['加急费']
    rows_inserted = 0
    for row in ws_rush.iter_rows(min_row=2):
        cells = {}
        for c in row:
            if c.value is not None and c.data_type != 'e':
                cells[c.column_letter] = c.value
        if not cells:
            continue
        # Convert date D if it's a number (Excel date serial)
        d_val = cells.get('D')
        if isinstance(d_val, (int, float)):
            from datetime import date
            try:
                d_val = str(date(1899, 12, 30).__class__.fromordinal(int(d_val) + 693594))
            except:
                d_val = str(d_val)
        cur.execute("""INSERT INTO salary_summary_rush_fee
          (section,name,emp_no,review_date,bonus_item,amount,emp_type) VALUES
          (%s,%s,%s,%s,%s,%s,%s)""", (
            txt(cells.get('A')), txt(cells.get('B')), txt(cells.get('C')),
            txt(d_val), txt(cells.get('E')),
            num(cells.get('F')), txt(cells.get('G')),
        ))
        rows_inserted += 1
    conn.commit()
    print("  加急费: %d rows inserted" % rows_inserted)
else:
    print("  加急费: already has data, skipped")

# ─── 8. 26年分红 ──────────────────────────────────────────────────────────────
print("Seeding 26年分红...")
cur.execute("SELECT COUNT(*) FROM salary_summary_26dividend")
if cur.fetchone()[0] == 0:
    conn.commit()
    print("  26年分红: no data rows in Excel, table ready")
else:
    print("  26年分红: already has data, skipped")

cur.close()
conn.close()
print("\nAll done!")
