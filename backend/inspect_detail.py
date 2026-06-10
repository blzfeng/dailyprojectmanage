import openpyxl, sys, datetime as dt
sys.stdout.reconfigure(encoding='utf-8')

def inspect_full(path, label):
    # read_only=False to see merged cells
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb.active
    print(f'\n====== {label} ======  {ws.max_row}r x {ws.max_column}c')
    print(f'Merged cells: {ws.merged_cells}')
    print('All non-empty rows:')
    for ri, row in enumerate(ws.iter_rows(min_row=1, values_only=True)):
        non_empty = [(i, v) for i,v in enumerate(row) if v is not None]
        if non_empty:
            print(f'  row{ri+1}: {non_empty}')
    wb.close()

inspect_full(r'F:\pianchahefenxi.xlsx', 'pianchahefenxi')
inspect_full(r'F:\goutongshixiang.xlsx', 'goutongshixiang')
