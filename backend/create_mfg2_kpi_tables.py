#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
创建制造二厂KPI数据完成值的数据库表并导入Excel数据
"""

import sys, zipfile, xml.etree.ElementTree as ET, json, datetime, re
sys.stdout.reconfigure(encoding='utf-8')

import pymysql
import openpyxl

EXCEL_PATH = 'F:/BLZ-金牌工作/接口开发文件/制造二厂KPI数据完成值.xlsx'

DB_CONFIG = {
    'host': '172.16.5.124',
    'port': 3306,
    'user': 'root',
    'password': 'jpadmin123,./',
    'database': 'akpisystemman',
    'charset': 'utf8mb4',
}

def get_sheet_names():
    with zipfile.ZipFile(EXCEL_PATH) as z:
        with z.open('xl/workbook.xml') as f:
            root = ET.fromstring(f.read().decode('utf-8'))
            ns = {'ns': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            return [s.get('name') for s in root.findall('.//ns:sheet', ns)]

def fix_surrogates(s):
    """移除Unicode孤立代理字符（U+D800-U+DFFF），确保字符串可以UTF-8/JSON序列化"""
    if not isinstance(s, str):
        return s
    return ''.join(c for c in s if not (0xD800 <= ord(c) <= 0xDFFF))

def clean_val(v):
    if v is None:
        return ''
    if isinstance(v, datetime.datetime):
        return v.strftime('%Y-%m-%d')
    if isinstance(v, datetime.date):
        return v.strftime('%Y-%m-%d')
    if isinstance(v, float):
        if v == int(v):
            return str(int(v))
        return str(round(v, 6))
    s = str(v).strip()
    return fix_surrogates(s)

def get_rows(ws):
    all_rows = []
    for row in ws.iter_rows(values_only=True):
        all_rows.append([clean_val(c) for c in row])
    # trim trailing empty rows
    while all_rows and all(v == '' for v in all_rows[-1]):
        all_rows.pop()
    return all_rows

def main():
    sheet_names = get_sheet_names()
    print(f'共 {len(sheet_names)} 个Sheet')

    wb = openpyxl.load_workbook(EXCEL_PATH, read_only=True, data_only=True)

    conn = pymysql.connect(**DB_CONFIG)
    cur = conn.cursor()

    for i, sheet_name in enumerate(sheet_names, 1):
        page_key = f'mfg2-kpi-s{i}'
        table_name = f'mfg2_kpi_s{i}'
        ws = wb[wb.sheetnames[i - 1]]
        rows = get_rows(ws)

        if not rows:
            print(f'  Sheet {i} [{sheet_name}] 无数据，跳过')
            continue

        # 确定列数（所有行中最大非空列数）
        max_cols = 0
        for row in rows:
            non_empty = len(row)
            while non_empty > 0 and row[non_empty - 1] == '':
                non_empty -= 1
            max_cols = max(max_cols, non_empty)

        if max_cols == 0:
            print(f'  Sheet {i} [{sheet_name}] 全空，跳过')
            continue

        # 使用第一行作为display headers
        header_row = rows[0] if rows else []
        col_headers = []
        col_names = []
        for ci in range(max_cols):
            h = header_row[ci] if ci < len(header_row) else ''
            col_headers.append(h if h else f'列{ci+1}')
            col_names.append(f'col{ci + 1}')

        # 确保 col_headers 中无代理字符（JSON序列化前二次清理）
        col_headers = [fix_surrogates(h) for h in col_headers]

        # 删除旧表和旧配置
        cur.execute(f'DROP TABLE IF EXISTS `{table_name}`')

        # 创建新表
        col_defs = ', '.join([f'`{c}` TEXT' for c in col_names])
        cur.execute(f'''
            CREATE TABLE `{table_name}` (
                id INT AUTO_INCREMENT PRIMARY KEY,
                {col_defs}
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ''')

        # 插入所有行（包括header行，前端展示完整数据）
        if len(col_names) > 0:
            placeholders = ', '.join(['%s'] * len(col_names))
            cols_sql = ', '.join([f'`{c}`' for c in col_names])
            insert_sql = f'INSERT INTO `{table_name}` ({cols_sql}) VALUES ({placeholders})'
            for row in rows:
                vals = []
                for ci in range(len(col_names)):
                    vals.append(row[ci] if ci < len(row) else '')
                cur.execute(insert_sql, vals)

        # 删除旧配置
        cur.execute('DELETE FROM quality_page_config WHERE page_key = %s', (page_key,))

        # 插入 quality_page_config
        headers_json = json.dumps(col_headers, ensure_ascii=False)
        columns_json = json.dumps(col_names, ensure_ascii=False)
        cur.execute('''
            INSERT INTO quality_page_config (page_key, table_name, sheet_name, column_headers, column_names, updated_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
        ''', (page_key, table_name, sheet_name, headers_json, columns_json))

        conn.commit()
        print(f'  Sheet {i} [{sheet_name}] → 表 {table_name}，{len(rows)} 行，{max_cols} 列 ✓')

    wb.close()
    cur.close()
    conn.close()
    print('\n导入完成！')

if __name__ == '__main__':
    main()
