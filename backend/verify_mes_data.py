#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""验证 MES 试组装各课室数据准确性"""
import sys
import oracledb
import pymysql

sys.stdout.reconfigure(encoding='utf-8')

ora = oracledb.connect(user='mesdemo', password='mesdemo', dsn='172.16.5.114:1521/mesprd')
my  = pymysql.connect(host='172.16.5.124', port=3306, user='root',
                      password='jpadmin123,./', database='akpisystemman', charset='utf8mb4')

oc = ora.cursor()
mc = my.cursor()

print("=" * 70)
print("1. 各前缀订单总数（order_stats / order_stats_all 的数据源）")
print("=" * 70)
oc.execute("""
SELECT CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD'
            WHEN CSKA002 LIKE 'MD%' THEN 'MD'
            WHEN CSKA002 LIKE 'DD%' THEN 'DD' END prefix,
       COUNT(DISTINCT CSKA002) total_orders
FROM MESDATA.CSKA_F
WHERE CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%'
GROUP BY CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD'
              WHEN CSKA002 LIKE 'MD%' THEN 'MD'
              WHEN CSKA002 LIKE 'DD%' THEN 'DD' END
""")
prefix_totals = {}
for r in oc.fetchall():
    prefix_totals[r[0]] = r[1]
    print(f"  前缀 {r[0]}: {r[1]} 个订单")

oc.execute("""
SELECT COUNT(DISTINCT CSKA002) FROM MESDATA.CSKA_F
WHERE CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%'
""")
total_all = oc.fetchone()[0]
print(f"  全部(ALL): {total_all} 个订单")

print()
print("=" * 70)
print("2. 各课室实际处理的订单数与异常数（不限时间）")
print("=" * 70)
classrooms = ['1101', '1021', '1112', '1126', '1088', 'YC017', 'YC008', 'YC007', 'YC028', 'YC101']
classroom_list = ",".join(f"'{c}'" for c in classrooms)

oc.execute(f"""
SELECT ka.CSKA003,
       SUBSTR(ka.CSKA002, 1, 2) prefix,
       COUNT(DISTINCT ka.CSKA002) dist_orders,
       COUNT(DISTINCT CASE WHEN ka.CSKA004 = 'N' THEN ka.CSKA002 END) abn_orders
FROM MESDATA.CSKA_F ka
WHERE ka.CSKA003 IN ({classroom_list})
  AND (ka.CSKA002 LIKE 'WD%' OR ka.CSKA002 LIKE 'MD%' OR ka.CSKA002 LIKE 'DD%')
GROUP BY ka.CSKA003, SUBSTR(ka.CSKA002, 1, 2)
ORDER BY ka.CSKA003, SUBSTR(ka.CSKA002, 1, 2)
""")
per_class = {}
for r in oc.fetchall():
    cls, pfx, cnt, abn = r
    key = cls.strip()
    if key not in per_class:
        per_class[key] = {}
    per_class[key][pfx] = (cnt, abn)
    print(f"  课室={cls.strip():<8} 前缀={pfx}  去重订单={cnt:<4} 异常订单={abn}")

print()
print("=" * 70)
print("3. 本月（2026-06）各课室订单数与异常数")
print("=" * 70)
oc.execute(f"""
SELECT ka.CSKA003,
       SUBSTR(ka.CSKA002, 1, 2) prefix,
       COUNT(DISTINCT ka.CSKA002) dist_orders,
       COUNT(DISTINCT CASE WHEN ka.CSKA004 = 'N' THEN ka.CSKA002 END) abn_orders
FROM MESDATA.CSKA_F ka
WHERE ka.CSKA003 IN ({classroom_list})
  AND (ka.CSKA002 LIKE 'WD%' OR ka.CSKA002 LIKE 'MD%' OR ka.CSKA002 LIKE 'DD%')
  AND TRUNC(ka.CSKACRTDT, 'MM') = TRUNC(SYSDATE, 'MM')
GROUP BY ka.CSKA003, SUBSTR(ka.CSKA002, 1, 2)
ORDER BY ka.CSKA003, SUBSTR(ka.CSKA002, 1, 2)
""")
per_class_month = {}
for r in oc.fetchall():
    cls, pfx, cnt, abn = r
    key = cls.strip()
    if key not in per_class_month:
        per_class_month[key] = {}
    per_class_month[key][pfx] = (cnt, abn)
    print(f"  课室={cls.strip():<8} 前缀={pfx}  去重订单={cnt:<4} 异常订单={abn}")

# SQL 逻辑：各课室用哪个 prefix 的 total_orders 作为试装单数
stat_map = {
    '1112': ('WD', 'single'), '1088': ('WD', 'single'),
    '1101': ('WD', 'single'), '物流课': ('WD', 'single'),
    '1126': ('MD', 'single'), '1021': ('DD', 'single'),
    'YC017': ('ALL', 'all'),  'YC008': ('ALL', 'all'),
}
room_names = {
    '1101': '衣柜3课', '1021': '制一课2车间', '1112': '制七课',
    '1126': '木门分厂', '1088': '衣柜2课', 'YC017': '技术课',
    'YC008': '排料课', '物流课': '物流课'
}
targets = {
    '1101': 89.0, '1021': 96.6, '1112': 89.0, '1126': 98.5,
    '1088': 89.0, 'YC017': 98.5, 'YC008': 98.5, '物流课': 98.5
}

# 合并物流课（YC007/YC028/YC101 → 物流课）
wuliu_keys = ['YC007', 'YC028', 'YC101']
per_class_month['物流课'] = per_class_month.get('物流课', {})
for wk in wuliu_keys:
    if wk in per_class_month:
        for pfx, (cnt, abn) in per_class_month[wk].items():
            if pfx in per_class_month['物流课']:
                oc2, oa2 = per_class_month['物流课'][pfx]
                per_class_month['物流课'][pfx] = (oc2 + cnt, oa2 + abn)
            else:
                per_class_month['物流课'][pfx] = (cnt, abn)

print()
print("=" * 70)
print("4. API 返回值 vs Oracle 真实值 vs MySQL override 对比")
print("=" * 70)

# 获取 API 数据（本月无日期过滤的实际返回）
api_data = {
    '1021': (19, 2, 89.47),
    '1088': (123, 4, 96.75),
    '1101': (123, 14, 88.62),
    '1112': (123, 4, 96.75),
    '1126': (1, 0, 100.0),
    'YC008': (143, 1, 99.3),
    'YC017': (143, 1, 99.3),
    '物流课': (123, 0, 100.0),
}

# 获取 override
mc.execute("SELECT room_code, display_count, display_abnormal, display_rate FROM mes_room_override WHERE month_key='2026-06'")
overrides = {}
for r in mc.fetchall():
    overrides[r[0]] = {'count': r[1], 'abnormal': r[2], 'rate': r[3]}

fixed_order = ['1101', '1021', '1112', '1126', '1088', 'YC017', 'YC008', '物流课']

issues = []

for ke in fixed_order:
    pfx, stype = stat_map.get(ke, ('?', '?'))
    # SQL 逻辑下的 试装单数
    if stype == 'all':
        sql_trial = total_all
    else:
        sql_trial = prefix_totals.get(pfx, 0)

    # 本月该课室自身的实际去重订单数
    own_month = per_class_month.get(ke, {})
    own_orders = sum(v[0] for v in own_month.values())
    own_abn    = sum(v[1] for v in own_month.values())

    api_trial, api_abn, api_rate = api_data.get(ke, (0, 0, 0))
    ov = overrides.get(ke, {})
    ov_count = ov.get('count') if ov else None
    ov_abn   = ov.get('abnormal') if ov else None
    ov_rate  = ov.get('rate') if ov else None

    name = room_names.get(ke, ke)
    target = targets.get(ke, 0)

    print(f"\n【{name}({ke})】 指标={target}%")
    print(f"  Oracle API → 试装单数={api_trial}, 异常单数={api_abn}, 合格率={api_rate}%")
    print(f"  本月自身订单 → 去重订单={own_orders}, 异常订单={own_abn}")
    print(f"  SQL逻辑（{pfx}前缀{'全部' if stype=='all' else ''}总单数）→ {sql_trial}")

    # 判断 override 显示值
    disp_count = ov_count if (ov_count is not None and ov_count != '') else str(api_trial)
    disp_abn   = ov_abn   if (ov_abn   is not None and ov_abn   != '') else str(api_abn)
    disp_rate  = ov_rate  if (ov_rate  is not None and ov_rate  != '') else f"{api_rate}%"
    print(f"  页面实际显示 → 试装单数={disp_count}, 异常单数={disp_abn}, 合格率={disp_rate}")

    # 标记问题
    flag = []
    if ov_count is not None and ov_count != '' and str(ov_count) != str(api_trial):
        flag.append(f"⚠ display_count被覆盖为'{ov_count}'（Oracle={api_trial}）")
    if ov_count == '' or ov_abn == '' or ov_rate == '':
        flag.append(f"⚠ 存在空字符串override（display_count='{ov_count}', display_abnormal='{ov_abn}', display_rate='{ov_rate}'）")
    if ov_rate is not None and ov_rate != '':
        try:
            r_val = float(str(ov_rate).replace('%', ''))
            real_rate = round((api_trial - api_abn) / api_trial * 100, 2) if api_trial > 0 else 0
            if abs(r_val - real_rate) > 0.1:
                flag.append(f"⚠ display_rate='{ov_rate}' 与Oracle计算值{real_rate}%不符")
        except:
            pass

    if flag:
        for f in flag:
            print(f"  {f}")
        issues.append(ke)
    else:
        print(f"  ✓ 无缓存问题")

print()
print("=" * 70)
print(f"5. 问题汇总：{len(issues)} 个课室存在 override 缓存问题")
print("=" * 70)
for ke in issues:
    print(f"  {room_names.get(ke,ke)}({ke}): {overrides.get(ke, {})}")

oc.close()
mc.close()
ora.close()
my.close()
