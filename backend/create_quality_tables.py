"""
Create individual tables for each quality weekly/monthly sheet.
Each table gets columns based on table_headers, plus id and updated_at.
"""
import pymysql
import json
import re

# Sheet name → English table name + page_key mapping
SHEET_CONFIG = {
    '一次交验合格率':          ('quality_first_pass_rate',       'quality-weekly-1'),
    '技术指标':                ('quality_technical_indicators',  'quality-monthly'),
    'G9指标':                 ('quality_g9_indicators',        'quality-weekly-2'),
    'G6门墙':                 ('quality_g6_door_wall',         'quality-weekly-3'),
    '大家装、返修、样柜指标':    ('quality_bulk_return_sample',   'quality-weekly-4'),
    '六大专项':                ('quality_six_special',          'quality-weekly-5'),
    '加权值':                 ('quality_weighted_value',        'quality-weekly-6'),
    '厨柜零售':                ('quality_cabinet_retail',        'quality-weekly-7'),
    '衣柜零售':                ('quality_wardrobe_retail',       'quality-weekly-8'),
    '木门零售':                ('quality_door_retail',           'quality-weekly-9'),
    '厨柜工程':                ('quality_cabinet_engineering',   'quality-weekly-10'),
    '衣柜工程':                ('quality_wardrobe_engineering',  'quality-weekly-11'),
    '木门工程':                ('quality_door_engineering',      'quality-weekly-12'),
    '精装批次':                ('quality_precision_batch',       'quality-weekly-13'),
    '重做返修+检出率':          ('quality_rework_detection',      'quality-weekly-14'),
    '试装':                   ('quality_trial_assembly',        'quality-weekly-15'),
    '拆包':                   ('quality_unpacking',             'quality-weekly-16'),
}

# Chinese header → English column name mapping
COLUMN_MAP = {
    '生产车间': 'workshop',
    '项目': 'item',
    '类别': 'category',
    '月份': 'month_name',
    '年度目标': 'annual_target',
    '单位': 'unit',
    '权重': 'weight',
    '底线': 'baseline',
    '达成': 'target',
    '挑战': 'challenge',
    '合计': 'total',
    '目标': 'target_val',
    '合格率': 'pass_rate',
    '不良单数': 'defect_count',
    '报检套数': 'inspection_count',
    '排单数': 'order_count',
    '生产总数': 'total_production',
    '内部': 'internal_defects',
    '外部': 'external_defects',
    '不良数汇总': 'total_defects',
    '异常单数': 'abnormal_count',
    '异常率': 'abnormal_rate',
    '接单量': 'order_quantity',
    '实际值': 'actual_value',
    '计划下单': 'planned_orders',
    '实际下单': 'actual_orders',
    '异常项目数': 'abnormal_items',
    '抽检项目数': 'inspection_items',
    '总单数': 'total_orders',
    '基准': 'baseline_val',
    '业务目标': 'business_target',
    '挑战目标': 'challenge_target',
    '实际单数': 'actual_orders_count',
    '检查数': 'check_count',
    '不良数': 'defect_count_val',
    '总排单数': 'total_planned_orders',
    '厨柜内部': 'cabinet_internal',
    '衣柜内部': 'wardrobe_internal',
    '厨柜外部': 'cabinet_external',
    '衣柜外部': 'wardrobe_external',
    '抽检批次数': 'inspection_batches',
    '合格批次数': 'qualified_batches',
    '批次数': 'batch_count',
    '检验批次数': 'inspection_batch_count',
    '合格率/达标率': 'pass_compliance_rate',
    # Additional mappings
    '目标值': 'target_value',
    '实际': 'actual',
    '差异': 'diff_val',
    '是否合格': 'is_qualified',
    '达标': 'standard_met',
    '不达标': 'standard_not_met',
    '合格': 'qualified',
    '不合格': 'unqualified',
}

def is_date_header(val):
    """Check if a header value looks like a date range e.g. '1.3-1.9', '2.28-3.6'"""
    if not isinstance(val, str):
        return False
    return bool(re.match(r'^\d{1,2}\.\d{1,2}-\d{1,2}\.\d{1,2}$', val))

def date_col_name(val):
    """Convert date range to column name: '1.3-1.9' → 'w_01_03_01_09'"""
    parts = val.split('-')
    result = 'w'
    for p in parts:
        nums = p.split('.')
        for n in nums:
            result += '_' + n.zfill(2)
    return result

def sanitize_col_name(header, idx, used_names):
    """Convert a header string to a valid MySQL column name."""
    val = str(header).strip()

    # Empty header
    if not val:
        name = f'col_{idx}'
        # Ensure uniqueness
        while name in used_names:
            idx += 1
            name = f'col_{idx}'
        return name

    # Date range pattern
    if is_date_header(val):
        name = date_col_name(val)
        if name in used_names:
            name = f'{name}_{idx}'
        return name

    # Try Chinese mapping
    if val in COLUMN_MAP:
        name = COLUMN_MAP[val]
        if name not in used_names:
            return name
        return f'{name}_{idx}'

    # Strip special chars, keep only alphanumeric and underscore
    cleaned = re.sub(r'[^\w]', '_', val)
    cleaned = re.sub(r'_+', '_', cleaned).strip('_').lower()
    if not cleaned:
        cleaned = f'col_{idx}'

    if cleaned[0].isdigit():
        cleaned = 'v_' + cleaned

    if cleaned not in used_names:
        return cleaned
    return f'{cleaned}_{idx}'

def main():
    conn = pymysql.connect(
        host='172.16.5.124', port=3306,
        user='root', password='jpadmin123,./',
        database='akpisystemman', charset='utf8mb4'
    )
    cur = conn.cursor()

    # Read all existing quality_weekly records
    cur.execute('SELECT page_key, sheet_name, table_headers, table_data FROM quality_weekly')
    records = cur.fetchall()

    # Map page_key → table_name
    page_table_map = {}
    for sheet_name, (table_name, page_key) in SHEET_CONFIG.items():
        page_table_map[page_key] = table_name

    created_tables = []

    for page_key, sheet_name, headers_json, data_json in records:
        if page_key not in page_table_map:
            print(f'SKIP: {sheet_name} ({page_key}) - no config')
            continue

        table_name = page_table_map[page_key]
        headers = json.loads(headers_json)
        data_rows = json.loads(data_json)

        if not headers or not data_rows:
            print(f'SKIP: {sheet_name} - empty data')
            continue

        # Generate column names
        col_names = []
        used_names = set()
        for i, h in enumerate(headers):
            name = sanitize_col_name(h, i, used_names)
            used_names.add(name)
            col_names.append(name)

        # Drop existing table and create new
        cur.execute(f'DROP TABLE IF EXISTS `{table_name}`')

        col_defs = ['id INT AUTO_INCREMENT PRIMARY KEY']
        for name in col_names:
            col_defs.append(f'`{name}` TEXT')
        col_defs.append('updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')

        create_sql = f'CREATE TABLE `{table_name}` (\n  ' + ',\n  '.join(col_defs) + '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
        cur.execute(create_sql)
        print(f'CREATED: {table_name} ({len(col_names)} cols) ← {sheet_name}')

        # Store headers as first row for reference (column comment)
        for i, name in enumerate(col_names):
            comment = str(headers[i])[:255] if i < len(headers) else ''
            cur.execute(f'ALTER TABLE `{table_name}` MODIFY COLUMN `{name}` TEXT COMMENT %s', (comment,))

        # Insert data rows
        placeholders = ', '.join(['%s'] * len(col_names))
        insert_sql = f'INSERT INTO `{table_name}` (' + ', '.join(f'`{n}`' for n in col_names) + f') VALUES ({placeholders})'

        inserted = 0
        for row in data_rows:
            # Pad/truncate to match column count
            vals = list(row[:len(col_names)])
            while len(vals) < len(col_names):
                vals.append('')
            # Convert all values to strings (MySQL TEXT columns)
            str_vals = [str(v) if v is not None and v != '' else '' for v in vals]
            cur.execute(insert_sql, str_vals)
            inserted += 1

        conn.commit()
        created_tables.append({
            'page_key': page_key,
            'table_name': table_name,
            'sheet_name': sheet_name,
            'columns': col_names,
            'original_headers': headers,
            'row_count': inserted,
        })
        print(f'  → Inserted {inserted} rows')

    # Update page_table mapping in a new config table
    cur.execute('''
        CREATE TABLE IF NOT EXISTS quality_page_config (
            id INT AUTO_INCREMENT PRIMARY KEY,
            page_key VARCHAR(50) NOT NULL UNIQUE,
            table_name VARCHAR(100) NOT NULL,
            sheet_name VARCHAR(100) NOT NULL,
            column_headers JSON NOT NULL,
            column_names JSON NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ''')

    cur.execute('DELETE FROM quality_page_config')
    for t in created_tables:
        cur.execute(
            'INSERT INTO quality_page_config (page_key, table_name, sheet_name, column_headers, column_names) VALUES (%s, %s, %s, %s, %s)',
            (t['page_key'], t['table_name'], t['sheet_name'],
             json.dumps(t['original_headers'], ensure_ascii=False),
             json.dumps(t['columns'], ensure_ascii=False))
        )

    conn.commit()
    cur.close()
    conn.close()

    print(f'\nDone! Created {len(created_tables)} tables + quality_page_config')
    for t in created_tables:
        print(f'  {t["page_key"]} → {t["table_name"]} ({t["row_count"]} rows)')


if __name__ == '__main__':
    main()
