import openpyxl, sys
sys.stdout.reconfigure(encoding='utf-8')
wb = openpyxl.load_workbook(r'F:\zhibiao.xlsx', data_only=True)
print(f'Sheets: {wb.sheetnames}')
for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    print(f'\n=== Sheet: {sheet_name} ({ws.max_row} rows x {ws.max_column} cols) ===')
    for ri, row in enumerate(ws.iter_rows(min_row=1, max_row=min(5, ws.max_row), values_only=True)):
        print(f'  row{ri+1}: {list(row)}')
wb.close()
