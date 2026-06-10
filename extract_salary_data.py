import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import openpyxl

wb = openpyxl.load_workbook('D:/薪资汇总表.xlsx', data_only=False)

def cell_info(cell):
    v = cell.value
    if v is None:
        return None
    if cell.data_type == 'f':
        return {'type': 'formula', 'expr': str(v)}
    if cell.data_type == 'e':
        return {'type': 'error', 'val': str(v)}
    return {'type': 'value', 'val': v}

results = {}
for sname in wb.sheetnames:
    ws = wb[sname]
    sheet_data = {'maxrow': ws.max_row, 'maxcol': ws.max_column, 'rows': []}
    for row in ws.iter_rows():
        row_cells = {}
        for cell in row:
            info = cell_info(cell)
            if info:
                row_cells[cell.column_letter] = info
        if row_cells:
            sheet_data['rows'].append({'row': row[0].row, 'cells': row_cells})
    results[sname] = sheet_data

with open('E:/Vs_Code/workspace/DailyProjectManage/test_temp/all_sheets.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print('Done! Sheets:', list(results.keys()))
for sname, sd in results.items():
    cnt = len(sd['rows'])
    print('  %s: %d non-empty rows, maxrow=%d' % (sname, cnt, sd['maxrow']))