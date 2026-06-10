import openpyxl, sys, datetime as dt
sys.stdout.reconfigure(encoding='utf-8')

def inspect(path, label):
    wb = openpyxl.load_workbook(path, data_only=True)
    print(f'\n====== {label} ======')
    print(f'Sheets: {wb.sheetnames}')
    for sn in wb.sheetnames:
        ws = wb[sn]
        print(f'\n  Sheet [{sn}]  {ws.max_row} rows x {ws.max_column} cols')
        for ri, row in enumerate(ws.iter_rows(min_row=1, max_row=min(6, ws.max_row), values_only=True)):
            non_empty = [(i, v) for i,v in enumerate(row) if v is not None]
            print(f'    row{ri+1}: {non_empty}')
    wb.close()

inspect(r'F:\pianchahefenxi.xlsx', 'pianchahefenxi')
inspect(r'F:\goutongshixiang.xlsx', 'goutongshixiang')
