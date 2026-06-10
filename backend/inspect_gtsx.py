import openpyxl, sys
sys.stdout.reconfigure(encoding='utf-8')
wb = openpyxl.load_workbook(r'F:\goutongshixiang.xlsx', data_only=True)
ws = wb.active
print(f'{ws.max_row}r x {ws.max_column}c')
print('Row 2 (headers):')
print([c.value for c in ws[2]])
print('\nAll rows from row 3:')
for ri, row in enumerate(ws.iter_rows(min_row=3, values_only=True)):
    vals = list(row)
    non_empty = [(i,v) for i,v in enumerate(vals) if v is not None]
    if non_empty:
        print(f'  row{ri+3}: {non_empty}')
wb.close()
