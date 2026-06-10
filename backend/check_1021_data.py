#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
诊断：制一课2车间(1021) 试组装数据为何显示为0
Oracle: 172.16.5.114:1521/mesprd  user=mesdemo
"""
import sys
try:
    import oracledb as cx_Oracle
    print("使用 oracledb 驱动")
except ImportError:
    try:
        import cx_Oracle
        print("使用 cx_Oracle 驱动")
    except ImportError:
        print("ERROR: 请先安装 oracledb 或 cx_Oracle：pip install oracledb")
        sys.exit(1)

sys.stdout.reconfigure(encoding='utf-8')

DSN  = "172.16.5.114:1521/mesprd"
USER = "mesdemo"
PASS = "mesdemo"

try:
    conn = cx_Oracle.connect(user=USER, password=PASS, dsn=DSN)
    print(f"Oracle 连接成功: {DSN}\n")
except Exception as e:
    print(f"Oracle 连接失败: {e}")
    sys.exit(1)

cur = conn.cursor()

def run(label, sql, params=None):
    print(f"{'='*60}")
    print(f"[{label}]")
    print(f"SQL: {sql.strip()[:200]}")
    try:
        if params:
            cur.execute(sql, params)
        else:
            cur.execute(sql)
        rows = cur.fetchall()
        cols = [d[0] for d in cur.description]
        print(f"列名: {cols}")
        print(f"结果({len(rows)}行):")
        for r in rows:
            print(f"  {r}")
    except Exception as e:
        print(f"  查询失败: {e}")
    print()

# 1. 检查 DD% 订单是否存在（不限时间）
run("1. DD%订单总数（不限时间）",
    "SELECT COUNT(DISTINCT CSKA002) cnt FROM MESDATA.CSKA_F WHERE CSKA002 LIKE 'DD%'")

# 2. 检查 1021 课室下的所有订单前缀分布
run("2. 1021课室下订单号前缀分布",
    "SELECT SUBSTR(CSKA002,1,2) prefix, COUNT(*) cnt "
    "FROM MESDATA.CSKA_F WHERE CSKA003='1021' GROUP BY SUBSTR(CSKA002,1,2) ORDER BY cnt DESC")

# 3. 检查 1021 + DD% 的记录数
run("3. 1021课室 + DD%订单 记录数",
    "SELECT COUNT(*) cnt FROM MESDATA.CSKA_F WHERE CSKA003='1021' AND CSKA002 LIKE 'DD%'")

# 4. 查看 1021 课室最近10条记录的订单号样本（不限时间）
run("4. 1021课室最新10条记录（订单号样本）",
    "SELECT CSKA002, CSKA003, CSKA004, CSKACRTDT "
    "FROM MESDATA.CSKA_F WHERE CSKA003='1021' "
    "ORDER BY CSKACRTDT DESC FETCH FIRST 10 ROWS ONLY")

# 5. 今天及最近7天的 DD% 订单数
run("5. 最近7天 DD%订单数",
    "SELECT TRUNC(CSKACRTDT) dt, COUNT(DISTINCT CSKA002) cnt "
    "FROM MESDATA.CSKA_F "
    "WHERE CSKA002 LIKE 'DD%' AND CSKACRTDT >= SYSDATE - 7 "
    "GROUP BY TRUNC(CSKACRTDT) ORDER BY dt")

# 6. 今天及最近7天 1021 + DD% 订单
run("6. 最近7天 1021课室+DD%订单数",
    "SELECT TRUNC(CSKACRTDT) dt, COUNT(DISTINCT CSKA002) cnt "
    "FROM MESDATA.CSKA_F "
    "WHERE CSKA003='1021' AND CSKA002 LIKE 'DD%' AND CSKACRTDT >= SYSDATE - 7 "
    "GROUP BY TRUNC(CSKACRTDT) ORDER BY dt")

# 7. 本月（当前月份）1021+DD%
run("7. 本月 1021课室+DD%订单",
    "SELECT COUNT(DISTINCT CSKA002) cnt "
    "FROM MESDATA.CSKA_F "
    "WHERE CSKA003='1021' AND CSKA002 LIKE 'DD%' "
    "AND TRUNC(CSKACRTDT,'MM') = TRUNC(SYSDATE,'MM')")

# 8. 全部课室代码（检查1021是否在库里）
run("8. CSKA_F中存在的所有课室代码(TOP 20)",
    "SELECT CSKA003 classroom, COUNT(*) cnt "
    "FROM MESDATA.CSKA_F "
    "GROUP BY CSKA003 ORDER BY cnt DESC FETCH FIRST 20 ROWS ONLY")

# 9. WD%/MD%/DD%各自的订单数量及日期范围
run("9. WD/MD/DD 前缀订单数量及日期范围",
    "SELECT CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD' "
    "            WHEN CSKA002 LIKE 'MD%' THEN 'MD' "
    "            WHEN CSKA002 LIKE 'DD%' THEN 'DD' END prefix, "
    "       COUNT(DISTINCT CSKA002) orders, "
    "       MIN(CSKACRTDT) min_dt, MAX(CSKACRTDT) max_dt "
    "FROM MESDATA.CSKA_F "
    "WHERE CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%' "
    "GROUP BY CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD' "
    "              WHEN CSKA002 LIKE 'MD%' THEN 'MD' "
    "              WHEN CSKA002 LIKE 'DD%' THEN 'DD' END")

cur.close()
conn.close()
print("诊断完成")