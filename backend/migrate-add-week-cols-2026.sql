-- ================================================================
-- 2026基地运营指标 - 新增5月周列迁移脚本
-- 创建时间: 2026-05-29
-- 变更内容:
--   1. 新增 week1_may / week2_may / week3_may 列（5月目标后）
--   2. 页面配置 column_headers 中"5月实际值"改为"5月汇总值"
--   3. 列顺序：...5月目标, 5月第一周, 5月第二周, 5月第三周, 5月汇总值, 得分
-- ================================================================

-- 步骤1: 在 base_operation_kpi_2026 表中新增周列（month_target 之后）
ALTER TABLE base_operation_kpi_2026
    ADD COLUMN IF NOT EXISTS week1_may TEXT COMMENT '5月第一周' AFTER month_target,
    ADD COLUMN IF NOT EXISTS week2_may TEXT COMMENT '5月第二周' AFTER week1_may,
    ADD COLUMN IF NOT EXISTS week3_may TEXT COMMENT '5月第三周' AFTER week2_may;

-- 步骤2: 更新页面配置（headers 新增三周列，实际值改为汇总值；columns 同步新增字段名）
UPDATE quality_page_config
SET
    column_headers = '["KPI类型","序号","指标类型","KPI名称","计算公式","权重","2025年实际值","2026年达标值","评分标准","数据提供部门","数据填写人","5月目标","5月第一周","5月第二周","5月第三周","5月汇总值","得分"]',
    column_names   = '["kpi_type","seq_no","indicator_type","kpi_name","calculation_formula","weight","actual_2025","target_2026","scoring_standard","data_provider","data_filler","month_target","week1_may","week2_may","week3_may","month_actual","score"]'
WHERE page_key = 'base-kpi-2026';
