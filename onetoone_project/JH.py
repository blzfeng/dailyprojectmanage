import requests
import pymysql
import time
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class APIDataAppender:
    """API数据追加到数据库（不去重）"""

    def __init__(self, db_config: Dict, api_url: str):
        self.db_config = db_config
        self.api_url = api_url

        # 字段映射：API字段名（中文） -> 数据库字段名（英文）
        self.field_mapping = {
            '实例标题': 'TITLE',
            '选择学员': 'XUEYUAN',
            '员工工号': 'GONGHAO',
            '岗位': 'GANGWEI',
            '课室': 'KESHI',
            '行为改变效果': 'CHANGE',
            '行为是否合格': 'HEGE',
            '稽核人员': 'JIHE',
            '稽核人工号': 'JIHENUM',
            '提交人': 'TIJIAO',
            '修改时间': 'UPTIMEKESHI'
        }

        # 排序字段（按修改时间升序）
        self.sort_field = '修改时间'

    # def fetch_data_from_api(self, date: str) -> Optional[List[Dict]]:
    #     """从API获取数据并按修改时间排序"""
    #     try:
    #         url = f"{self.api_url}?date={date}"
    #         logger.info(f"请求API: {url}")
    #
    #         start_time = time.time()
    #         response = requests.get(url, timeout=300)
    #         elapsed = time.time() - start_time
    #
    #         logger.info(f"API响应时间: {elapsed:.2f}秒, 状态码: {response.status_code}")
    #
    #         if response.status_code == 200:
    #             data = response.json()
    #             if data.get('success'):
    #                 records = data.get('data', [])
    #                 logger.info(f"成功获取 {len(records)} 条数据")
    #
    #                 # 按修改时间排序（升序，早的在前）
    #                 if records and self.sort_field in records[0]:
    #                     records.sort(key=lambda x: x.get(self.sort_field, ''))
    #                     logger.info(f"已按 {self.sort_field} 排序")
    #
    #                 return records
    #             else:
    #                 logger.error(f"API返回失败: {data}")
    #                 return None
    #         else:
    #             logger.error(f"API请求失败: {response.status_code}")
    #             return None
    #
    #     except requests.exceptions.Timeout:
    #         logger.error("API请求超时")
    #         return None
    #     except Exception as e:
    #         logger.error(f"API请求异常: {e}")
    #         return None

    def fetch_data_from_api(self, date: str) -> Optional[List[Dict]]:
        """从API获取数据并按修改时间排序（只保留指定日期）"""
        try:
            url = f"{self.api_url}?date={date}"
            logger.info(f"请求API: {url}")

            start_time = time.time()
            response = requests.get(url, timeout=600)
            elapsed = time.time() - start_time

            logger.info(f"API响应时间: {elapsed:.2f}秒, 状态码: {response.status_code}")

            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    all_records = data.get('data', [])
                    logger.info(f"API原始返回 {len(all_records)} 条数据")

                    # 严格按指定日期过滤
                    filtered_records = []
                    for record in all_records:
                        modify_time = record.get(self.sort_field, '')
                        if modify_time:
                            # 提取日期部分（YYYY-MM-DD）
                            record_date = modify_time.split()[0] if ' ' in modify_time else modify_time
                            if record_date == date:
                                filtered_records.append(record)

                    logger.info(f"过滤后保留 {len(filtered_records)} 条符合日期 {date} 的数据")

                    # 如果过滤后没有数据，提前返回
                    if not filtered_records:
                        logger.warning(f"没有找到日期为 {date} 的数据")
                        return []

                    # 按修改时间排序（升序，早的在前）
                    if filtered_records and self.sort_field in filtered_records[0]:
                        filtered_records.sort(key=lambda x: x.get(self.sort_field, ''))
                        logger.info(f"已按 {self.sort_field} 排序")
                        logger.info(f"最早修改时间: {filtered_records[0].get(self.sort_field)}")
                        logger.info(f"最晚修改时间: {filtered_records[-1].get(self.sort_field)}")

                    return filtered_records
                else:
                    logger.error(f"API返回失败: {data}")
                    return None
            else:
                logger.error(f"API请求失败: {response.status_code}")
                return None

        except requests.exceptions.Timeout:
            logger.error("API请求超时")
            return None
        except Exception as e:
            logger.error(f"API请求异常: {e}")
            return None

    def get_db_connection(self):
        """获取数据库连接"""
        try:
            conn = pymysql.connect(
                host=self.db_config['host'],
                port=self.db_config.get('port', 3306),
                user=self.db_config['user'],
                password=self.db_config['password'],
                database=self.db_config['database'],
                charset='utf8mb4',
                connect_timeout=10
            )
            return conn
        except Exception as e:
            logger.error(f"数据库连接失败: {e}")
            raise

    def get_table_columns(self, table_name: str) -> List[str]:
        """获取表的列名"""
        conn = self.get_db_connection()
        try:
            cursor = conn.cursor()
            cursor.execute(f"DESCRIBE `{table_name}`")
            columns = [row[0] for row in cursor.fetchall()]
            cursor.close()
            return columns
        finally:
            conn.close()

    def append_data(self, table_name: str, data_list: List[Dict]):
        """
        追加数据到表（仅插入，不去重）

        Args:
            table_name: 表名
            data_list: 要插入的数据列表
        """
        if not data_list:
            logger.warning("没有数据需要插入")
            return

        conn = self.get_db_connection()
        cursor = conn.cursor()

        # 获取数据库表的列名
        db_columns = self.get_table_columns(table_name)
        logger.info(f"数据库表字段: {db_columns}")

        # 排除自增ID字段（让它自动生成）
        auto_increment_field = 'ID'
        insert_columns = [col for col in db_columns if col != auto_increment_field]

        # 转换并过滤数据（中文API字段名 -> 英文字段名）
        mapped_data_list = []
        for data in data_list:
            mapped_data = {}
            # 根据映射关系转换字段
            for api_field, db_field in self.field_mapping.items():
                if api_field in data and db_field in insert_columns:
                    value = data[api_field]
                    mapped_data[db_field] = value

            if mapped_data:
                mapped_data_list.append(mapped_data)

        if not mapped_data_list:
            logger.error("没有有效的字段可以插入")
            return

        # 获取所有要插入的字段
        all_fields = list(self.field_mapping.values())
        # 只保留表中存在的字段
        all_fields = [field for field in all_fields if field in insert_columns]

        logger.info(f"将插入的字段: {all_fields}")

        # 批量插入数据
        insert_count = 0
        error_count = 0

        # 使用批量插入提高性能
        batch_size = 100  # 每批插入100条
        for i in range(0, len(mapped_data_list), batch_size):
            batch = mapped_data_list[i:i + batch_size]

            try:
                # 构建批量插入SQL
                placeholders = ', '.join(['%s'] * len(all_fields))
                fields_str = ', '.join([f"`{field}`" for field in all_fields])

                # 准备批量数据
                batch_values = []
                for mapped_data in batch:
                    row_values = [mapped_data.get(field) for field in all_fields]
                    batch_values.append(row_values)

                # 执行批量插入
                insert_sql = f"INSERT INTO `{table_name}` ({fields_str}) VALUES ({placeholders})"
                cursor.executemany(insert_sql, batch_values)
                conn.commit()

                insert_count += len(batch)
                logger.info(f"已插入 {insert_count}/{len(mapped_data_list)} 条数据")

            except Exception as e:
                logger.error(f"批量插入失败: {e}")
                # 如果批量失败，尝试逐条插入
                for mapped_data in batch:
                    try:
                        values = [mapped_data.get(field) for field in all_fields]
                        cursor.execute(insert_sql, values)
                        conn.commit()
                        insert_count += 1
                    except Exception as e2:
                        logger.error(f"单条插入失败: {e2}")
                        logger.error(f"问题数据: {mapped_data}")
                        error_count += 1

        cursor.close()
        conn.close()

        logger.info(f"追加完成 - 成功: {insert_count}, 失败: {error_count}")

    # def sync_data(self, date: str, table_name: str = 'cjihedetail_data'):
    #     """
    #     同步数据主函数（仅追加）
    #
    #     Args:
    #         date: 要同步的日期
    #         table_name: 目标表名
    #     """
    #     logger.info(f"开始追加 {date} 的数据到表 {table_name}...")
    #     start_time = time.time()
    #
    #     # 1. 从API获取数据（已按修改时间排序）
    #     api_data = self.fetch_data_from_api(date)
    #     if not api_data:
    #         logger.error("获取API数据失败")
    #         return
    #
    #     # 2. 显示第一条数据的字段结构
    #     if api_data:
    #         logger.info(f"API返回字段（中文）: {list(api_data[0].keys())}")
    #         logger.info(f"数据已按 '{self.sort_field}' 排序")
    #         if len(api_data) > 0:
    #             logger.info(f"最早修改时间: {api_data[0].get(self.sort_field)}")
    #             logger.info(f"最晚修改时间: {api_data[-1].get(self.sort_field)}")
    #
    #     # 3. 追加到数据库
    #     self.append_data(table_name, api_data)
    #
    #     elapsed = time.time() - start_time
    #     logger.info(f"数据同步完成，总耗时: {elapsed:.2f}秒")

    def sync_data(self, date: str, table_name: str = 'cjihedetail_data'):
        """
        同步数据主函数（仅追加指定日期）

        Args:
            date: 要同步的日期（格式：YYYY-MM-DD）
            table_name: 目标表名
        """
        logger.info(f"开始追加 {date} 的数据到表 {table_name}...")
        start_time = time.time()

        # 1. 从API获取数据（已按修改时间过滤和排序）
        api_data = self.fetch_data_from_api(date)
        if api_data is None:
            logger.error("获取API数据失败")
            return

        if not api_data:
            logger.warning(f"日期 {date} 没有数据需要插入")
            return

        # 2. 二次确认：确保所有数据的日期都是指定的日期
        for record in api_data:
            modify_time = record.get('修改时间', '')
            record_date = modify_time.split()[0] if ' ' in modify_time else modify_time
            if record_date != date:
                logger.error(f"发现日期不匹配的数据: {record_date}，期望 {date}，跳过此条")
                # 可以选择过滤掉或报错

        # 3. 显示数据统计
        logger.info(f"将插入 {len(api_data)} 条数据")
        if len(api_data) > 0:
            logger.info(f"数据日期范围: {api_data[0].get(self.sort_field)} 到 {api_data[-1].get(self.sort_field)}")

        # 4. 追加到数据库
        self.append_data(table_name, api_data)

        elapsed = time.time() - start_time
        logger.info(f"数据同步完成，总耗时: {elapsed:.2f}秒")



def main():
    """主函数"""
    # 数据库配置
    db_config = {
        'host': '172.16.5.124',
        'port': 3306,
        'user': 'root',
        'password': 'jpadmin123,./',
        'database': 'jp_lake'
    }

    # API配置 - 使用新的接口地址
    api_url = "http://172.16.5.170:5001/api/audit"

    # 创建同步器
    appender = APIDataAppender(db_config, api_url)

    # 追加指定日期的数据
    appender.sync_data(
        date='2026-06-03',  # API参数日期
        table_name='cjihedetail_data'  # 数据库表名
    )

    # 如果需要追加多天数据，可以这样使用：
    # dates = ['2026-04-30', '2026-05-01', '2026-05-02']
    # for date in dates:
    #     appender.sync_data(date, 'cjihedetail_data')
    #     time.sleep(2)


if __name__ == "__main__":
    main()