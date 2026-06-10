import openpyxl, sys
sys.stdout.reconfigure(encoding='utf-8')
wb = openpyxl.load_workbook(r'F:\zhibiao.xlsx', data_only=True)
ws = wb['Sheet1']
print(f'Total: {ws.max_row} rows x {ws.max_column} cols')
print('\nAll rows:')
for ri, row in enumerate(ws.iter_rows(min_row=1, values_only=True)):
    non_empty = [(i, v) for i, v in enumerate(row) if v is not None]
    if non_empty:
        print(f'  row{ri+1}: {non_empty}')
wb.close()
