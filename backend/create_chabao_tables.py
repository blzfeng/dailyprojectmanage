"""
创建拆包检验数据表并从FineReport导入数据。
表名: chabao_jianya_data
页面Key: chabao-jianya
"""
import sys, io
if sys.platform == "win32":
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")
    except AttributeError:
        pass
import pymysql
import json
import urllib.request
import urllib.parse
import csv
import io

FINEREPORT_CSV_URL = (
    "http://192.168.5.96:7080/webroot/decision/view/report"
    "?viewlet=symes%2FCAYRF357.cpt&op=export&format=csv"
)

DB_CONFIG = dict(
    host="172.16.5.124", port=3306,
    user="root", password="jpadmin123,./",
    database="akpisystemman", charset="utf8mb4",
)

TABLE_NAME   = "chabao_jianya_data"
PAGE_KEY     = "chabao-jianya"
SHEET_NAME   = "拆包检验"

# CSV列 → 数据库列名
COLUMN_MAP = [
    ("检验日期", "jianya_date"),
    ("课室",     "keshi"),
    ("批次号",   "pici_hao"),
    ("订单号",   "order_no"),
    ("条码号",   "barcode"),
    ("箱码",     "box_code"),
    ("检查片数", "check_count"),
    ("不良片数", "defect_count"),
    ("检验人员", "inspector"),
]

HEADERS     = [c[0] for c in COLUMN_MAP]
COL_NAMES   = [c[1] for c in COLUMN_MAP]


def fetch_csv_rows():
    """从FineReport获取CSV数据，处理向下填充空单元格，返回行列表"""
    print(f"[1] 正在从 FineReport 获取CSV数据...")
    req = urllib.request.Request(
        FINEREPORT_CSV_URL,
        headers={"User-Agent": "Mozilla/5.0"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()

    # 尝试检测编码
    for enc in ("utf-8-sig", "utf-8", "gbk", "gb2312"):
        try:
            text = raw.decode(enc)
            break
        except Exception:
            continue
    else:
        text = raw.decode("utf-8", errors="replace")

    reader = csv.DictReader(io.StringIO(text))
    rows = []
    # 向下填充：保留上一行各列的值
    last_vals = {h: "" for h in HEADERS}
    for row in reader:
        filled = {}
        for h, col in COLUMN_MAP:
            v = (row.get(h) or "").strip()
            if v:
                last_vals[h] = v
            filled[col] = last_vals[h]
        rows.append(filled)

    print(f"    ✓ 获取到 {len(rows)} 行数据")
    return rows


def create_table(conn):
    cur = conn.cursor()
    cur.execute(f"DROP TABLE IF EXISTS `{TABLE_NAME}`")
    cur.execute(f"""
        CREATE TABLE `{TABLE_NAME}` (
            `id`           INT AUTO_INCREMENT PRIMARY KEY,
            `jianya_date`  VARCHAR(50)  NULL COMMENT '检验日期',
            `keshi`        VARCHAR(200) NULL COMMENT '课室',
            `pici_hao`     VARCHAR(200) NULL COMMENT '批次号',
            `order_no`     VARCHAR(100) NULL COMMENT '订单号',
            `barcode`      VARCHAR(100) NULL COMMENT '条码号',
            `box_code`     VARCHAR(100) NULL COMMENT '箱码',
            `check_count`  VARCHAR(50)  NULL COMMENT '检查片数',
            `defect_count` VARCHAR(50)  NULL COMMENT '不良片数',
            `inspector`    VARCHAR(100) NULL COMMENT '检验人员',
            `updated_at`   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='拆包检验数据';
    """)
    conn.commit()
    print(f"[2] 表 `{TABLE_NAME}` 创建成功")


def upsert_page_config(conn):
    """插入或更新 quality_page_config 中的配置行"""
    cur = conn.cursor()
    headers_json  = json.dumps(HEADERS,    ensure_ascii=False)
    col_names_json = json.dumps(COL_NAMES, ensure_ascii=False)

    # 检查是否已存在
    cur.execute("SELECT id FROM quality_page_config WHERE page_key = %s", (PAGE_KEY,))
    row = cur.fetchone()
    if row:
        cur.execute("""
            UPDATE quality_page_config
               SET table_name      = %s,
                   sheet_name      = %s,
                   column_headers  = %s,
                   column_names    = %s,
                   updated_at      = NOW()
             WHERE page_key = %s
        """, (TABLE_NAME, SHEET_NAME, headers_json, col_names_json, PAGE_KEY))
        print(f"[3] quality_page_config 已更新 (page_key={PAGE_KEY})")
    else:
        cur.execute("""
            INSERT INTO quality_page_config
                   (page_key, table_name, sheet_name, column_headers, column_names, updated_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
        """, (PAGE_KEY, TABLE_NAME, SHEET_NAME, headers_json, col_names_json))
        print(f"[3] quality_page_config 已插入 (page_key={PAGE_KEY})")
    conn.commit()


def import_rows(conn, rows):
    if not rows:
        print("[4] 无数据可导入")
        return
    cur = conn.cursor()
    cols_sql = ", ".join(f"`{c}`" for c in COL_NAMES)
    placeholders = ", ".join(["%s"] * len(COL_NAMES))
    sql = f"INSERT INTO `{TABLE_NAME}` ({cols_sql}) VALUES ({placeholders})"
    batch = [[r[c] for c in COL_NAMES] for r in rows]
    cur.executemany(sql, batch)
    conn.commit()
    print(f"[4] 成功导入 {len(rows)} 行数据")


def main():
    print("=" * 55)
    print("  拆包检验数据表初始化")
    print("=" * 55)

    rows = fetch_csv_rows()

    conn = pymysql.connect(**DB_CONFIG)
    try:
        create_table(conn)
        upsert_page_config(conn)
        import_rows(conn, rows)
    finally:
        conn.close()

    print("\n✓ 初始化完成！")


if __name__ == "__main__":
    main()
