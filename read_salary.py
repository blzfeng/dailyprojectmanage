import openpyxl
import sys
from openpyxl.utils import get_column_letter

wb_f = openpyxl.load_workbook(r'F:\BLZ-金牌工作\技能开发\26年月薪资核算.xlsx', data_only=False)
wb_v = openpyxl.load_workbook(r'F:\BLZ-金牌工作\技能开发\26年月薪资核算.xlsx', data_only=True)

ws_f = wb_f.active
ws_v = wb_v.active

out = []
out.append(f'Sheet名称: {ws_f.title}')
out.append(f'数据范围: {ws_f.dimensions}')
out.append(f'行数: {ws_f.max_row}, 列数: {ws_f.max_column}')
out.append('')

# 先读合并单元格信息
out.append('=== 合并单元格 ===')
for merged in ws_f.merged_cells.ranges:
    out.append(f'  {merged}')
out.append('')

# 逐列输出列标题（第1、2行）
out.append('=== 列标题（第1行） ===')
for c in range(1, ws_f.max_column + 1):
    col = get_column_letter(c)
    v1 = ws_v[f'{col}1'].value
    v2 = ws_v[f'{col}2'].value
    if v1 is not None or v2 is not None:
        out.append(f'  {col}: 行1={v1} | 行2={v2}')
out.append('')

# 逐行读取所有数据（值 + 公式）
out.append('=== 逐行读取（含公式）===')
for r in range(1, ws_f.max_row + 1):
    row_vals = []
    for c in range(1, ws_f.max_column + 1):
        col = get_column_letter(c)
        cell_f = ws_f[f'{col}{r}']
        cell_v = ws_v[f'{col}{r}']
        val = cell_v.value
        formula = cell_f.value
        is_formula = formula is not None and str(formula).startswith('=')
        if val is not None or is_formula:
            formula_str = str(formula) if is_formula else ''
            row_vals.append(f'  {col}{r}: 值={val} | 公式={formula_str}')
    if row_vals:
        out.append(f'--- 第{r}行 ---')
        out.extend(row_vals)

with open(r'F:\BLZ-金牌工作\技能开发\salary_analysis.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(out))
print('分析完成，结果写入 salary_analysis.txt')