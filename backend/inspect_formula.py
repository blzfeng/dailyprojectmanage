import openpyxl, sys
sys.stdout.reconfigure(encoding='utf-8')

# Read WITHOUT data_only to see raw cell content (formulas or values)
wb = openpyxl.load_workbook(r'F:\pianchahefenxi.xlsx', data_only=False)
ws = wb.active
print(f'{ws.max_row} rows x {ws.max_column} cols')
print('All non-empty cells (first 20 rows):')
for ri, row in enumerate(ws.iter_rows(min_row=1, max_row=ws.max_row)):
    cells = [(c.coordinate, c.value) for c in row if c.value is not None]
    if cells:
        print(f'  row{ri+1}: {cells}')
wb.close()
