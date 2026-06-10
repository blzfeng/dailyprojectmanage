"""培训数据导出 API - 从钉钉宜搭表单获取数据并导出为 CSV / JSON"""
import sys
import os

# 启动前检查依赖
_MISSING_DEPS = []
try:
    from flask import Flask, request, jsonify, send_file
except ImportError:
    _MISSING_DEPS.append("flask")
try:
    import requests
except ImportError:
    _MISSING_DEPS.append("requests")
try:
    import pandas as pd
except ImportError:
    _MISSING_DEPS.append("pandas")

if _MISSING_DEPS:
    print("=" * 60)
    print("错误：缺少必要的依赖库")
    print("请运行以下命令安装：")
    print(f"  pip install {' '.join(_MISSING_DEPS)}")
    print("=" * 60)
    sys.exit(1)

import json
import time
from datetime import datetime
from typing import Dict, List, Any, Optional

app = Flask(__name__)


class YidaAPI:
    def __init__(self, app_key: str, app_secret: str, app_type: str,
                 system_token: str, form_uuid: str, user_id: str, form_uuids: dict = None):
        self.app_key = app_key
        self.app_secret = app_secret
        self.app_type = app_type
        self.system_token = system_token
        self.form_uuid = form_uuid
        self.user_id = user_id
        self.form_uuids = form_uuids or {}

        self.token_url = "https://oapi.dingtalk.com/gettoken"
        self.search_url = "https://api.dingtalk.com/v1.0/yida/forms/instances/search"

        self.access_token = None
        self.token_expire_at = 0
        self.token_fail_until = 0  # 获取 token 失败后冷却到此时再重试

    def get_access_token(self) -> Optional[str]:
        if self.access_token and time.time() < self.token_expire_at:
            return self.access_token
        # 如果上次获取失败且在冷却期内，直接返回 None，避免频繁重试
        if self.token_fail_until > 0 and time.time() < self.token_fail_until:
            return None

        params = {
            "appkey": self.app_key,
            "appsecret": self.app_secret
        }

        try:
            response = requests.get(self.token_url, params=params, timeout=30)
            result = response.json()

            if result.get("errcode") == 0:
                self.access_token = result.get("access_token")
                self.token_expire_at = time.time() + 7200 - 300
                self.token_fail_until = 0  # 成功后重置失败冷却
                return self.access_token
            else:
                self.token_fail_until = time.time() + 60  # 失败后冷却 60 秒
                return None
        except Exception:
            self.token_fail_until = time.time() + 60  # 网络异常后冷却 60 秒
            return None

    def search_page(self, current_page: int, page_size: int = 100, form_uuid: str = None,
                    modified_from: str = None, modified_to: str = None,
                    max_retries: int = 3) -> Dict[str, Any]:
        """搜索一页数据，支持临时错误自动重试"""
        access_token = self.get_access_token()
        if not access_token:
            return {"success": False, "error": "无法获取access_token", "fatal": True}

        headers = {
            "Content-Type": "application/json",
            "x-acs-dingtalk-access-token": access_token
        }

        body = {
            "systemToken": self.system_token,
            "userId": self.user_id,
            "appType": self.app_type,
            "formUuid": form_uuid if form_uuid else self.form_uuid,
            "currentPage": current_page,
            "pageSize": page_size,
            "language": "zh_CN"
        }

        # 服务端时间范围筛选（大幅减少拉取量，避免超时）
        # 注意：钉钉宜搭 API 使用 GMT 时间，modifiedTimeGMT 字段本身就是 GMT
        # 日期格式支持 yyyy-MM-dd HH:mm:ss
        if modified_from:
            body["modifiedFromTimeGMT"] = modified_from
        if modified_to:
            body["modifiedToTimeGMT"] = modified_to

        last_error = None
        for retry in range(max_retries):
            try:
                response = requests.post(self.search_url, json=body, headers=headers, timeout=60)
                result = response.json()

                if "data" in result:
                    return {
                        "success": True,
                        "data": result.get("data", []),
                        "totalCount": result.get("totalCount", 0)
                    }
                else:
                    err_code = result.get('code', '')
                    err_msg = result.get('message', '未知错误')
                    # ServiceUnavailable 等临时错误可重试
                    if err_code in ('ServiceUnavailable', 'InternalError') and retry < max_retries - 1:
                        print(f"API 临时错误 ({err_code})，第 {retry+1}/{max_retries} 次重试...")
                        time.sleep(1 + retry)
                        last_error = f"{err_code}: {err_msg}"
                        continue
                    return {"success": False, "error": err_msg, "fatal": False}
            except requests.exceptions.Timeout:
                if retry < max_retries - 1:
                    print(f"请求超时，第 {retry+1}/{max_retries} 次重试...")
                    time.sleep(1 + retry)
                    last_error = "请求超时"
                    continue
                return {"success": False, "error": "请求超时", "fatal": False}
            except Exception as e:
                if retry < max_retries - 1:
                    print(f"网络异常，第 {retry+1}/{max_retries} 次重试: {e}")
                    time.sleep(1 + retry)
                    last_error = str(e)
                    continue
                return {"success": False, "error": str(e), "fatal": False}

        return {"success": False, "error": last_error or "未知错误", "fatal": False}

    def extract_date(self, date_value) -> str:
        """提取日期，返回 YYYY-MM-DD（使用 GMT 日期）"""
        if not date_value:
            return ""
        if isinstance(date_value, (int, float)):
            dt = datetime.fromtimestamp(date_value / 1000)
            return dt.strftime("%Y-%m-%d")
        elif isinstance(date_value, str):
            if 'T' in date_value:
                return date_value[:10]
            elif len(date_value) >= 10:
                return date_value[:10]
        return ""

    def extract_datetime(self, datetime_value) -> str:
        """提取日期时间，返回 YYYY-MM-DD HH:MM:SS（使用 GMT 时间）"""
        if not datetime_value:
            return ""
        if isinstance(datetime_value, (int, float)):
            dt = datetime.fromtimestamp(datetime_value / 1000)
            return dt.strftime("%Y-%m-%d %H:%M:%S")
        elif isinstance(datetime_value, str):
            if 'T' in datetime_value:
                date_part = datetime_value.split('T')[0]
                time_part = datetime_value.split('T')[1].replace('Z', '').split('.')[0]
                if time_part.count(':') == 1:
                    time_part = time_part + ":00"
                return f"{date_part} {time_part}"
            elif len(datetime_value) >= 19:
                return datetime_value[:19]
            else:
                return datetime_value
        return ""

    def extract_employee_name(self, employee_value) -> str:
        """提取员工姓名"""
        if not employee_value:
            return ""
        if isinstance(employee_value, dict):
            return employee_value.get("name", "")
        elif isinstance(employee_value, str):
            return employee_value
        return ""

    def extract_fields(self, item: Dict) -> Dict:
        """从原始数据中提取需要的字段（第一张表：培训表）"""
        form_data = item.get("formData", {})

        extracted = {
            "授课老师": form_data.get("teacher", ""),
            "老师工号": form_data.get("textField_lv54r5yn", ""),
            "学员姓名": form_data.get("textField_lv54r5yp", ""),
            "学员工号": form_data.get("textField_lv54r5yo", ""),
            "所属车间": form_data.get("textField_lvyo121h", ""),
            "培训主题": form_data.get("selectField_lv61nhow", ""),
            "培训日期": self.extract_date(form_data.get("dateField_lupdiqyv", "")),
            "教材编号": form_data.get("textField_lvyo121j", ""),
            "岗位名称": form_data.get("textField_m83y6y0r", ""),
            "班组": form_data.get("textField_lwlvc6bf", ""),
            "修改时间": self.extract_datetime(item.get("modifiedTimeGMT", "")),
            "成绩": form_data.get("textField_lvc28omh", ""),
            "是否及格": form_data.get("textField_lvc28omi", ""),
            "随机数": form_data.get("textField_lvhqsk2e", ""),
            "培训完拍照上传": json.dumps(form_data.get("imageField_lva9ddtz", []), ensure_ascii=False) if form_data.get(
                "imageField_lva9ddtz") else "",
            "培训时常(min)": form_data.get("numberField_lzxlej3u", ""),
            "详情": "详情",
            "实例ID": item.get("formInstanceId", ""),
            "开始培训时间": self.extract_datetime(form_data.get("dateField_lzxlej3s", "")),
            "开始考试时间": self.extract_datetime(form_data.get("dateField_lzxlej3t", ""))
        }
        return extracted

    def extract_audit_fields(self, item: Dict) -> Dict:
        """从原始数据中提取需要的字段（第二张表：稽核表）"""
        form_data = item.get("formData", {})

        # 处理稽核人员字段
        audit_person = form_data.get("employeeField_m8rbhea1", "")
        if isinstance(audit_person, str):
            audit_person_name = audit_person.strip("[]'\"")
        elif isinstance(audit_person, list) and len(audit_person) > 0:
            audit_person_name = audit_person[0] if isinstance(audit_person[0], str) else str(audit_person[0])
        elif isinstance(audit_person, dict):
            audit_person_name = audit_person.get("name", "")
        else:
            audit_person_name = str(audit_person) if audit_person else ""

        # 稽核人工号
        audit_person_workno = form_data.get("textField_martptl1", "")

        # 正确提取提交人
        originator = item.get("originator", {})
        if isinstance(originator, dict):
            user_name = originator.get("userName", {})
            if isinstance(user_name, dict):
                submitter = user_name.get("nameInChinese", "")
            else:
                submitter = str(originator.get("name", "")) if originator.get("name") else ""
        else:
            submitter = str(originator) if originator else ""

        if not submitter:
            submitter = form_data.get("nameInChinese", "")

        extracted = {
            "实例标题": item.get("title", ""),
            "选择学员": form_data.get("selectField_m8f71hh7", ""),
            "员工工号": form_data.get("textField_m8f71hh8", ""),
            "岗位": form_data.get("textField_m8f71hha", ""),
            "课室": form_data.get("textField_m8f71hhb", ""),
            "行为改变效果": form_data.get("numberField_m8f71hia", ""),
            "行为是否合格": form_data.get("textField_m8icyi2v", ""),
            "稽核人员": audit_person_name,
            "稽核人工号": audit_person_workno,
            "提交人": submitter,
            "修改时间": self.extract_datetime(item.get("modifiedTimeGMT", "")),
            "创建时间": self.extract_datetime(item.get("createdTimeGMT", "")),
        }
        return extracted

    def extract_green_audit_fields(self, item: Dict) -> Dict:
        """从原始数据中提取需要的字段（第三张表：绿享稽核表）"""
        form_data = item.get("formData", {})

        # 处理稽核人员字段
        audit_person = form_data.get("employeeField_m8rbhea1", "")
        if isinstance(audit_person, str):
            audit_person_name = audit_person.strip("[]'\"")
        elif isinstance(audit_person, list) and len(audit_person) > 0:
            audit_person_name = audit_person[0] if isinstance(audit_person[0], str) else str(audit_person[0])
        elif isinstance(audit_person, dict):
            audit_person_name = audit_person.get("name", "")
        else:
            audit_person_name = str(audit_person) if audit_person else ""

        # 稽核人工号
        audit_person_workno = form_data.get("textField_martptl1", "")

        # 提取提交人
        originator = item.get("originator", {})
        if isinstance(originator, dict):
            user_name = originator.get("userName", {})
            if isinstance(user_name, dict):
                submitter = user_name.get("nameInChinese", "")
            else:
                submitter = str(originator.get("name", "")) if originator.get("name") else ""
        else:
            submitter = str(originator) if originator else ""

        if not submitter:
            submitter = form_data.get("nameInChinese", "")

        extracted = {
            "实例标题": item.get("title", ""),
            "选择学员": form_data.get("selectField_m8f71hh7", ""),
            "员工工号": form_data.get("textField_m8f71hh8", ""),
            "岗位": form_data.get("textField_m8f71hha", ""),
            "课室": form_data.get("textField_m8f71hhb", ""),
            "行为改变效果": form_data.get("numberField_m8f71hia", ""),
            "行为是否合格": form_data.get("textField_m8icyi2v", ""),
            "稽核人员": audit_person_name,
            "稽核人工号": audit_person_workno,
            "提交人": submitter,
            "修改时间": self.extract_datetime(item.get("modifiedTimeGMT", "")),
            "创建时间": self.extract_datetime(item.get("createdTimeGMT", "")),
        }
        return extracted

    # 在 YidaAPI 类中添加新的提取方法
    def extract_employee_info_fields(self, item: Dict) -> Dict:
        """从原始数据中提取需要的字段（员工信息表）"""
        form_data = item.get("formData", {})

        # 提取提交人信息
        originator = item.get("originator", {})
        if isinstance(originator, dict):
            user_name = originator.get("userName", {})
            if isinstance(user_name, dict):
                submitter = user_name.get("nameInChinese", "")
            else:
                submitter = str(originator.get("name", "")) if originator.get("name") else ""
        else:
            submitter = str(originator) if originator else ""

        if not submitter:
            submitter = form_data.get("nameInChinese", "")

        # 提取提交人组织
        submitter_org = ""
        originator_dept = item.get("originatorDeptName", "")
        if originator_dept:
            submitter_org = originator_dept
        else:
            submitter_org = form_data.get("department", "")

        extracted = {
            "人员": form_data.get("textField_3z8ygbg", ""),
            "工号": form_data.get("textField_rozkmkc", ""),
            "部门": form_data.get("textField_f0znqqm", ""),
            "课室": form_data.get("textField_iqi0did", ""),
            "级别": form_data.get("textField_egvg3ml", ""),
            "班组": form_data.get("textField_0ppift3", ""),
            "岗位": form_data.get("textField_1h79wra", ""),
            "班次": form_data.get("textField_lwrkug91", ""),
            "在职情况": form_data.get("selectField_lwvxnfg1", ""),
            "提交人": submitter,
            # "提交人组织": submitter_org,
            "提交人组织": "金牌家居",
            "创建时间": self.extract_datetime(item.get("createdTimeGMT", "")),
            "修改时间": self.extract_datetime(item.get("modifiedTimeGMT", "")),
            "员工培训权重": form_data.get("numberField_lvg1be5u", ""),
            "推送次数": form_data.get("numberField_m28z8vz3", ""),
            "上次培训日期": self.extract_date(form_data.get("dateField_m2liwoym", "")),
            "员工红牌浪费点培训次数": form_data.get("numberField_m7n471s0", ""),
            "员工设备培训次数": form_data.get("numberField_m7n471s1", ""),
            "当月安全是否培训": form_data.get("numberField_m8y62zl9", ""),
            "当月品质是否培训": form_data.get("numberField_m8y62zla", ""),
            "当月5S是培训": form_data.get("numberField_m9xycir1", ""),
            "当月关键对话是否培训": form_data.get("numberField_ma0ppvft", ""),
            "当月全员持续改善是否培训": form_data.get("numberField_ma3pdpjd", ""),
            "当月工艺是否培训": form_data.get("numberField_ma3pdpje", ""),
            "当月红牌浪费点是否培训": form_data.get("numberField_ma3pdpjf", ""),
            "当月设备是否培训": form_data.get("numberField_ma3pdpjg", ""),
            "当月是否培训": form_data.get("numberField_ma3pdpjh", ""),
            "当月稽核次数": form_data.get("numberField_mjb6h7nt", "")
        }
        return extracted

    def is_modified_in_range(self, item: Dict, target_date: str) -> bool:
        """判断修改时间（modifiedTimeGMT）是否在指定日期范围内（一天）"""
        modified_time = item.get("modifiedTimeGMT", "")
        if not modified_time:
            return False

        modified_date = self.extract_date(modified_time)
        return modified_date == target_date

    def get_training_data(self, target_date: str, page_size: int = 100) -> Dict[str, Any]:
        """获取培训数据（第一张表），按修改时间筛选"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        consecutive_api_errors = 0
        max_consecutive_empty = 5
        max_api_errors = 10
        last_valid_page = 0

        # 服务端按 GMT 日期精确筛选
        modified_from = f"{target_date} 00:00:00"
        modified_to = f"{target_date} 23:59:59"
        print(f"开始查询培训表，筛选修改时间: {target_date}")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size,
                                      modified_from=modified_from,
                                      modified_to=modified_to)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    return {"success": False, "error": result.get('error'), "targetDate": target_date, "data": all_data}
                # 非致命错误（API 临时故障）→ 重试同一页
                consecutive_api_errors += 1
                print(f"API 错误 (第{consecutive_api_errors}次): {result.get('error')}，重试第 {page} 页...")
                if consecutive_api_errors >= max_api_errors:
                    return {"success": False, "error": f"API 连续 {consecutive_api_errors} 次错误: {result.get('error')}", "targetDate": target_date, "data": all_data}
                time.sleep(2)
                continue

            consecutive_api_errors = 0  # 成功后重置

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            filtered_items = []
            for item in page_data:
                if self.is_modified_in_range(item, target_date):
                    extracted = self.extract_fields(item)
                    filtered_items.append(extracted)

            if filtered_items:
                all_data.extend(filtered_items)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 符合 {len(filtered_items)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "targetDate": target_date,
            "data": all_data
        }

    def get_training_data_range(self, start_date: str, end_date: str, page_size: int = 100) -> Dict[str, Any]:
        """获取培训数据（日期范围），按修改时间筛选"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        consecutive_api_errors = 0
        max_consecutive_empty = 5
        max_api_errors = 10
        last_valid_page = 0

        modified_from = f"{start_date} 00:00:00"
        modified_to = f"{end_date} 23:59:59"
        print(f"开始查询培训表，筛选范围: {start_date} ~ {end_date}")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size,
                                      modified_from=modified_from,
                                      modified_to=modified_to)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    return {"success": False, "error": result.get('error'), "startDate": start_date, "endDate": end_date, "data": all_data}
                consecutive_api_errors += 1
                print(f"API 错误 (第{consecutive_api_errors}次): {result.get('error')}，重试第 {page} 页...")
                if consecutive_api_errors >= max_api_errors:
                    return {"success": False, "error": f"API 连续 {consecutive_api_errors} 次错误: {result.get('error')}", "startDate": start_date, "endDate": end_date, "data": all_data}
                time.sleep(2)
                continue

            consecutive_api_errors = 0

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            filtered_items = []
            for item in page_data:
                modified_date = self.extract_date(item.get("modifiedTimeGMT", ""))
                if modified_date and start_date <= modified_date <= end_date:
                    extracted = self.extract_fields(item)
                    filtered_items.append(extracted)

            if filtered_items:
                all_data.extend(filtered_items)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 符合 {len(filtered_items)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "startDate": start_date,
            "endDate": end_date,
            "data": all_data
        }

    def get_audit_data(self, form_uuid: str, target_date: str, page_size: int = 100) -> Dict[str, Any]:
        """获取稽核数据（第二张表），按修改时间筛选"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        consecutive_api_errors = 0
        max_consecutive_empty = 5
        max_api_errors = 10
        last_valid_page = 0

        # 服务端按 GMT 日期精确筛选
        modified_from = f"{target_date} 00:00:00"
        modified_to = f"{target_date} 23:59:59"
        print(f"开始查询稽核表，表单UUID: {form_uuid}")
        print(f"筛选修改时间: {target_date}")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size, form_uuid,
                                      modified_from=modified_from,
                                      modified_to=modified_to)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    return {"success": False, "error": result.get('error'), "targetDate": target_date, "data": all_data}
                consecutive_api_errors += 1
                print(f"API 错误 (第{consecutive_api_errors}次): {result.get('error')}，重试第 {page} 页...")
                if consecutive_api_errors >= max_api_errors:
                    return {"success": False, "error": f"API 连续 {consecutive_api_errors} 次错误: {result.get('error')}", "targetDate": target_date, "data": all_data}
                time.sleep(2)
                continue

            consecutive_api_errors = 0

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            filtered_items = []
            for item in page_data:
                if self.is_modified_in_range(item, target_date):
                    extracted = self.extract_audit_fields(item)
                    filtered_items.append(extracted)

            if filtered_items:
                all_data.extend(filtered_items)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 符合 {len(filtered_items)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "targetDate": target_date,
            "data": all_data
        }

    def get_green_audit_data(self, form_uuid: str, target_date: str, page_size: int = 100) -> Dict[str, Any]:
        """获取绿享稽核数据（第三张表），按修改时间筛选"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        consecutive_api_errors = 0
        max_consecutive_empty = 5
        max_api_errors = 10
        last_valid_page = 0

        # 服务端按 GMT 日期精确筛选
        modified_from = f"{target_date} 00:00:00"
        modified_to = f"{target_date} 23:59:59"
        print(f"开始查询绿享稽核表，表单UUID: {form_uuid}")
        print(f"筛选修改时间: {target_date}")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size, form_uuid,
                                      modified_from=modified_from,
                                      modified_to=modified_to)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    return {"success": False, "error": result.get('error'), "targetDate": target_date, "data": all_data}
                consecutive_api_errors += 1
                print(f"API 错误 (第{consecutive_api_errors}次): {result.get('error')}，重试第 {page} 页...")
                if consecutive_api_errors >= max_api_errors:
                    return {"success": False, "error": f"API 连续 {consecutive_api_errors} 次错误: {result.get('error')}", "targetDate": target_date, "data": all_data}
                time.sleep(2)
                continue

            consecutive_api_errors = 0

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            filtered_items = []
            for item in page_data:
                if self.is_modified_in_range(item, target_date):
                    extracted = self.extract_green_audit_fields(item)
                    filtered_items.append(extracted)

            if filtered_items:
                all_data.extend(filtered_items)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 符合 {len(filtered_items)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "targetDate": target_date,
            "data": all_data
        }

    # 在 YidaAPI 类中添加获取员工信息数据的方法
    def get_employee_info_data(self, target_date: str = None, page_size: int = 100) -> Dict[str, Any]:
        """获取员工信息数据（不传日期则返回全部数据；传日期则按修改时间当天筛选）"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        consecutive_api_errors = 0
        max_consecutive_empty = 5
        max_api_errors = 10
        last_valid_page = 0

        emp_form_uuid = self.form_uuids.get("employee_info", self.form_uuid)
        # 不用 API 时间筛选（钉钉宜搭对 employee_info 表单的时间参数支持不稳定）
        # 直接拉全量数据（~1468 条，约 15 页），本地按需过滤
        print(f"开始查询员工信息表，表单UUID: {emp_form_uuid}")
        if target_date:
            print(f"本地筛选修改日期: {target_date}")
        else:
            print("返回全部数据")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size, emp_form_uuid)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    return {"success": False, "error": result.get('error'), "targetDate": target_date, "data": all_data}
                consecutive_api_errors += 1
                print(f"API 错误 (第{consecutive_api_errors}次): {result.get('error')}，重试第 {page} 页...")
                if consecutive_api_errors >= max_api_errors:
                    return {"success": False, "error": f"API 连续 {consecutive_api_errors} 次错误: {result.get('error')}", "targetDate": target_date, "data": all_data}
                time.sleep(2)
                continue

            consecutive_api_errors = 0

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            current_page_data = []
            for item in page_data:
                if target_date:
                    # 按日期筛选：返回修改日期 <= target_date 的所有记录
                    modified_time = item.get("modifiedTimeGMT", "")
                    if modified_time and self.extract_date(modified_time) <= target_date:
                        extracted = self.extract_employee_info_fields(item)
                        current_page_data.append(extracted)
                else:
                    # 不传日期：返回全部数据
                    extracted = self.extract_employee_info_fields(item)
                    current_page_data.append(extracted)

            if current_page_data:
                all_data.extend(current_page_data)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 获取 {len(current_page_data)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无匹配数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "targetDate": target_date,
            "description": f"修改日期 <= {target_date} 的数据" if target_date else "员工信息表全部数据",
            "data": all_data
        }

    def get_all_employee_info_data(self, page_size: int = 100) -> Dict[str, Any]:
        """获取所有员工信息数据（不筛选修改时间，导出全部数据）"""
        all_data = []
        page = 1
        consecutive_empty_pages = 0
        max_consecutive_empty = 15
        last_valid_page = 0

        emp_form_uuid = self.form_uuids.get("employee_info", self.form_uuid)
        print(f"开始查询员工信息表所有数据，表单UUID: {emp_form_uuid}")
        print("正在获取全部数据...")

        while True:
            print(f"查询第 {page} 页...")
            result = self.search_page(page, page_size, emp_form_uuid)

            if not result.get("success"):
                if result.get("fatal"):
                    print(f"致命错误，停止查询: {result.get('error')}")
                    break
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                time.sleep(0.5)
                continue

            page_data = result.get("data", [])

            if not page_data:
                consecutive_empty_pages += 1
                if consecutive_empty_pages >= max_consecutive_empty:
                    break
                page += 1
                continue

            # 提取所有数据，不进行日期筛选
            current_page_data = []
            for item in page_data:
                extracted = self.extract_employee_info_fields(item)
                current_page_data.append(extracted)

            if current_page_data:
                all_data.extend(current_page_data)
                consecutive_empty_pages = 0
                last_valid_page = page
                print(f"第 {page} 页: 获取 {len(current_page_data)} 条，累计 {len(all_data)} 条")
            else:
                consecutive_empty_pages += 1
                if last_valid_page > 0 and consecutive_empty_pages >= max_consecutive_empty:
                    print(f"连续 {consecutive_empty_pages} 页无数据，停止查询")
                    break

            if len(page_data) < page_size:
                break

            page += 1
            time.sleep(0.2)

        return {
            "success": True,
            "totalCount": len(all_data),
            "description": "员工信息表全部数据",
            "data": all_data
        }


# ========== 配置信息 ==========
CONFIG = {
    "app_key": "dingjgpf0nprtakgfksb",
    "app_secret": "DaiBAqMBqwCN7YKAkFDluZjTO864y3TcEbb9s0TVIVjWX6ywVLO6CUnhXIm_KAEJ",
    "app_type": "APP_Z4L2Q37NM5ST4YD1OZOY",
    "system_token": "09866181WTPJGNOVANHN9708HEXC2K0MT9PULMX",
    "form_uuid": "FORM-66F9AA86363A41C5BAE1AEC95F041A3B4GXC",
    "user_id": "202507010013"
}

# 在 FORM_UUIDS 字典后面添加新的表单 UUID
FORM_UUIDS = {
    "training": "FORM-66F9AA86363A41C5BAE1AEC95F041A3B4GXC",
    "audit": "FORM-7DAB2143EFFD481BA31D52312C9BC5080K7U",
    "green_audit": "FORM-DBEA7DD2A26C4915B30A06087D9AA6D6XZUP",
    "employee_info": "FORM-5C0722379B1F4AAF946F3009CAD8CF806EB4"  # 新增：员工信息表
}

# ========== 保存路径配置 ==========
# 根据运行环境选择保存路径（可修改为适合 172.16.5.124 的路径）
# 常用选项:
# 1. 当前目录: "./SkillFileSave"
# 2. D盘: "D:/SkillFileSave"
# 3. 共享目录: "//172.16.5.124/SharedFolder/SkillFileSave"
SAVE_DIR = "D:/ERPapi/ONETONOESave"  # 默认保存到 D 盘，请根据实际情况修改


# ========== 路由定义 ==========
@app.route('/')
def index():
    return jsonify({
        "name": "培训数据导出 API",
        "version": "3.0",
        "status": "running",
        "server_ip": "172.16.5.170",
        "description": "按修改时间（modifiedTimeGMT）筛选当天数据",
        "usage": {
            "training": "/api/training?date=2026-04-30",
            "audit": "/api/audit?date=2026-04-30",
            "green_audit": "/api/green-audit?date=2026-04-30",
            "employee_info": "/api/employee-info?date=2026-04-30"
        }
    })


@app.route('/api/training', methods=['GET'])
def get_training_data():
    """获取培训数据 JSON（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_training_data(target_date)

    # 保存 JSON 文件
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"training_data_{target_date}_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/training/export', methods=['GET'])
def export_training_data():
    """导出培训数据 CSV 文件（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_training_data(target_date)

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"training_data_{target_date}_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500


# ========== 培训表日期范围接口 ==========
@app.route('/api/training/range', methods=['GET'])
def get_training_data_range():
    """获取培训数据 JSON（按日期范围筛选，默认 2026-05-01 ~ 2026-05-24）"""
    start_date = request.args.get('start_date', '2026-05-01')
    end_date = request.args.get('end_date', '2026-05-24')

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_training_data_range(start_date, end_date)

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"training_data_{start_date}_{end_date}_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/training/range/export', methods=['GET'])
def export_training_data_range():
    """导出培训数据 CSV 文件（按日期范围筛选，默认 2026-05-01 ~ 2026-05-24）"""
    start_date = request.args.get('start_date', '2026-05-01')
    end_date = request.args.get('end_date', '2026-05-24')

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_training_data_range(start_date, end_date)

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"training_data_{start_date}_{end_date}_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500


# ========== 稽核表接口 ==========
@app.route('/api/audit', methods=['GET'])
def get_audit_data():
    """获取稽核数据 JSON（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_audit_data(FORM_UUIDS["audit"], target_date)

    # 保存 JSON 文件
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"audit_data_{target_date}_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/audit/export', methods=['GET'])
def export_audit_data():
    """导出稽核数据 CSV 文件（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_audit_data(FORM_UUIDS["audit"], target_date)

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"audit_data_{target_date}_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500


# ========== 绿享稽核表接口 ==========
@app.route('/api/green-audit', methods=['GET'])
def get_green_audit_data():
    """获取绿享稽核数据 JSON（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_green_audit_data(FORM_UUIDS["green_audit"], target_date)

    # 保存 JSON 文件
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"green_audit_data_{target_date}_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/green-audit/export', methods=['GET'])
def export_green_audit_data():
    """导出绿享稽核数据 CSV 文件（按修改时间筛选一天数据）"""
    target_date = request.args.get('date')

    if not target_date:
        return jsonify({"error": "缺少参数 date，格式: YYYY-MM-DD"}), 400

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_green_audit_data(FORM_UUIDS["green_audit"], target_date)

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"green_audit_data_{target_date}_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500


# 添加新的路由接口（放在现有的路由后面）

# ========== 员工信息表接口 ==========
@app.route('/api/employee-info', methods=['GET'])
def get_employee_info_data():
    """获取员工信息数据 JSON（始终返回全部数据，忽略 date 参数）"""
    target_date = request.args.get('date')

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    # 始终返回全部数据，不做日期筛选
    result = api.get_employee_info_data()

    # 保存 JSON 文件
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"employee_info_data_{target_date}_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/employee-info/export', methods=['GET'])
def export_employee_info_data():
    """导出员工信息数据 CSV 文件（始终返回全部数据，忽略 date 参数）"""
    target_date = request.args.get('date')

    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    # 始终返回全部数据，不做日期筛选
    result = api.get_employee_info_data()

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"employee_info_data_{target_date}_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500

# ========== 员工信息表全部数据接口（不分时间筛选） ==========
@app.route('/api/employee-info/all', methods=['GET'])
def get_all_employee_info_data():
    """获取员工信息表全部数据 JSON（不筛选修改时间，导出所有数据）"""
    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_all_employee_info_data()

    # 保存 JSON 文件
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        json_filename = f"employee_info_all_data_{timestamp}.json"
        json_filepath = os.path.join(SAVE_DIR, json_filename)
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f"✅ JSON 已保存: {json_filepath}")
    except Exception as e:
        print(f"保存失败: {e}")

    return jsonify(result)


@app.route('/api/employee-info/all/export', methods=['GET'])
def export_all_employee_info_data():
    """导出员工信息表全部数据 CSV（不筛选修改时间，导出所有数据）"""
    api = YidaAPI(**CONFIG, form_uuids=FORM_UUIDS)
    result = api.get_all_employee_info_data()

    if not result.get("data"):
        return jsonify({"error": "没有数据"}), 404

    try:
        os.makedirs(SAVE_DIR, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"employee_info_all_data_{timestamp}.csv"
        filepath = os.path.join(SAVE_DIR, filename)

        df = pd.DataFrame(result["data"])
        df.to_csv(filepath, index=False, encoding='utf-8-sig')

        return send_file(filepath, as_attachment=True, download_name=filename, mimetype='text/csv')
    except Exception as e:
        return jsonify({"error": f"导出失败: {str(e)}"}), 500




if __name__ == '__main__':
    # 获取本机IP地址用于显示
    import socket
    try:
        hostname = socket.gethostname()
        local_ip = socket.gethostbyname(hostname)
    except:
        local_ip = "172.16.5.124"

    # 验证并创建保存目录（如果D盘不可用，回退到当前目录）
    try:
        os.makedirs(SAVE_DIR, exist_ok=True)
        # 测试写入权限
        test_file = os.path.join(SAVE_DIR, ".write_test")
        with open(test_file, 'w') as f:
            f.write("test")
        os.remove(test_file)
    except Exception:
        SAVE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "SkillFileSave")
        os.makedirs(SAVE_DIR, exist_ok=True)
        print(f"⚠ 原始保存路径不可用，已切换到: {SAVE_DIR}")

    # 禁用Flask reloader以避免Windows上的进程问题
    # 通过环境变量 FLASK_DEBUG=1 可重新启用调试模式
    debug_mode = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")

    print("=" * 60)
    print("培训数据 API 服务已启动 (v3.0 - CSV格式)")
    print(f"服务器地址: {local_ip}")
    print("=" * 60)
    print("\n接口地址（按修改时间 modifiedTimeGMT 筛选当天数据）:")
    print(f"  培训表 JSON: http://{local_ip}:5001/api/training?date=2026-04-30")
    print(f"  培训表 CSV: http://{local_ip}:5001/api/training/export?date=2026-04-30")
    print(f"  稽核表 JSON: http://{local_ip}:5001/api/audit?date=2026-04-30")
    print(f"  稽核表 CSV: http://{local_ip}:5001/api/audit/export?date=2026-04-30")
    print(f"  绿享稽核表 JSON: http://{local_ip}:5001/api/green-audit?date=2026-04-30")
    print(f"  绿享稽核表 CSV: http://{local_ip}:5001/api/green-audit/export?date=2026-04-30")
    print(f"  员工信息表 JSON: http://{local_ip}:5001/api/employee-info?date=2026-04-30")
    print(f"  员工信息表 CSV: http://{local_ip}:5001/api/employee-info/export?date=2026-04-30")
    print("\n员工信息表全部数据接口（导出所有数据，不分时间）:")
    print(f"  员工信息表全部 JSON: http://{local_ip}:5001/api/employee-info/all")
    print(f"  员工信息表全部 CSV: http://{local_ip}:5001/api/employee-info/all/export")
    print("\n文件保存路径:", SAVE_DIR)
    print("\n筛选规则:")
    print("  所有表均使用修改时间（modifiedTimeGMT）字段筛选")
    print("  参数 date 格式: YYYY-MM-DD，获取该天修改的数据")
    print("=" * 60)

    app.run(host='0.0.0.0', port=5001, debug=debug_mode, use_reloader=debug_mode, threaded=True)