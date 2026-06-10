-- ================================================================
-- 2026基地运营指标 初始化脚本
-- 创建时间: 2026-05-23
-- ================================================================

-- 创建 quality_page_config 表（如不存在）
CREATE TABLE IF NOT EXISTS quality_page_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    page_key VARCHAR(100) NOT NULL UNIQUE COMMENT '页面标识键',
    table_name VARCHAR(100) NOT NULL COMMENT '数据表名',
    sheet_name VARCHAR(200) NOT NULL COMMENT 'Sheet名称',
    column_headers TEXT NOT NULL COMMENT 'JSON: 列显示标题数组',
    column_names TEXT NOT NULL COMMENT 'JSON: 列数据库字段名数组',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_page_key (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='品质/运营页面配置表';

-- 创建 2026基地运营指标 数据表
CREATE TABLE IF NOT EXISTS base_operation_kpi_2026 (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kpi_type VARCHAR(50) COMMENT 'KPI类型',
    seq_no VARCHAR(20) COMMENT '序号',
    indicator_type VARCHAR(100) COMMENT '指标类型',
    kpi_name VARCHAR(500) COMMENT 'KPI名称',
    calculation_formula TEXT COMMENT '计算公式',
    weight VARCHAR(100) COMMENT '权重',
    actual_2025 TEXT COMMENT '2025年实际值',
    target_2026 TEXT COMMENT '2026年达标值',
    scoring_standard MEDIUMTEXT COMMENT '评分标准',
    data_provider VARCHAR(100) COMMENT '数据提供部门',
    data_filler VARCHAR(50) COMMENT '数据填写人',
    month_target TEXT COMMENT '5月目标',
    month_actual TEXT COMMENT '5月实际值',
    score VARCHAR(100) COMMENT '得分',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='2026年泗阳基地组织KPI考核数据';

-- 注册页面配置
INSERT IGNORE INTO quality_page_config (page_key, table_name, sheet_name, column_headers, column_names)
VALUES (
    'base-kpi-2026',
    'base_operation_kpi_2026',
    '2026基地运营指标',
    '["KPI类型","序号","指标类型","KPI名称","计算公式","权重","2025年实际值","2026年达标值","评分标准","数据提供部门","数据填写人","5月目标","5月实际值","得分"]',
    '["kpi_type","seq_no","indicator_type","kpi_name","calculation_formula","weight","actual_2025","target_2026","scoring_standard","data_provider","data_filler","month_target","month_actual","score"]'
);

-- 插入数据（仅在表为空时插入）
INSERT INTO base_operation_kpi_2026
    (kpi_type, seq_no, indicator_type, kpi_name, calculation_formula, weight, actual_2025, target_2026, scoring_standard, data_provider, data_filler, month_target, month_actual, score)
SELECT t.* FROM (
SELECT '数值型KPI', '1', '交期', '订单准交率', '∑准交单数/总单数*100%', '扣分项', '98.59%', '99.00%', '（1）指标为扣分项：每降低0.2%扣1分', '营销服务', '甄笑笑', '99.00%', '100%', NULL UNION ALL
SELECT '数值型KPI', '2', '品质', '一次安装异常率（总）', '∑异常单量/总单量*100%（全品类）', '10%', '2.45%', '1.97%', '（1）指标得分=10分*（2-实际值/达标值）
（2）该指标最高得分10分', '技术品质', '刘溪', '1.97%', '2.0%', NULL UNION ALL
SELECT '数值型KPI', '3', '品质', '衣柜一次安装异常率', '∑异常单量/总单量*100%（衣柜）', '20%', '2.80%', '2.18%', '（1）指标得分=20分*（2-实际值/达标值）
（2）该指标最高得分20分', '技术品质', '刘溪', '2.18%', NULL, NULL UNION ALL
SELECT '数值型KPI', '4', '成本', '板材综合利用率', '产出金额/实际领出金额*100%', '15%', '85.17%', '86.00%', '（1）指标达到达标值为15分
（2）每降低0.1%减0.3分
（3）该指标最高得分15分', '基地财经课', '王佳男', '85.71%', NULL, NULL UNION ALL
SELECT '数值型KPI', '5', '成本', '库存周转', '平均存货=（本月期初金额+本月期末金额）/2
周转率=本期发出/平均存货', '15%', '1.05', '1.27', '（1）指标得分=15分*实际值/达标值；
（2）该指标最高得分15分', '基地财经课', '甄笑笑', '1.25', NULL, NULL UNION ALL
SELECT '数值型KPI', '6', '安环', '环保事件', '环保事件发生受到政府相关部门处罚', '扣分项', '0', '0', '（1）受到金额处罚：每起扣0.5分', '人事安环', '韦忠', '0', NULL, NULL UNION ALL
SELECT '数值型KPI', '7', '安环', '工伤事故数', '事故统计标准：因公负伤事故（不含上下班途中）
评级数统计标准：以国家通行评级标准为准
无评级数统计标准：医疗费用≥2000元', '扣分项', '6', '3', '（1）超过达标值开始扣分
（2）评级事故：1-5级，每起扣2分，6-10级，每起扣1分
（3）无评级事故：每起扣0.5分', '应急办公室', '韦忠', '0', NULL, NULL UNION ALL
SELECT '任务型KPI', '8', '专项', 'G6-门墙破局式增长', NULL, '4%', '1、门墙产品内部异常率2.8%', NULL, '1.内部异常率计算公式：∑基地责任门墙返修单数/门墙总单量*100%  说明：分子分母包含ERP2970全渠道G6执行组评分', 'G6执行组', '刘溪', '2.80%', NULL, NULL UNION ALL
SELECT '任务型KPI', '9', '专项', 'G7-毛利率逆势回升', NULL, '4%', '1、板材综合利用率86.3%
2、人力/设备标准产能达成率80%', NULL, '1、产出金额/实领金额
2、实际产能/标准产能
G7执行组评分', 'G7执行组', '王佳男', '1、板材综合利用率85.71% 
2、人力/设备标准产能达成率90%', NULL, NULL UNION ALL
SELECT '任务型KPI', '10', '专项', 'G8-高端产品全贯通', NULL, '4%', '1、木皮高定产品供货价对标市场价差额10%
2、铝框制品供货价对比市场价差额10%', NULL, '1、指标定义：通过1年时间供货价对标市场价10%差额，以核算部门提供数据为准；
2、计算公式：（金牌内部结算价-金牌对外采购价）/金牌对外采购价，以核算部门提供数据为准；
3、产品定义：木皮高定工艺同面对纹对色，木皮加工环节全打通；
4、市场参考价：650元/㎡胡桃/柚木(10%差额价为715元)
（初算，以12月标准确立，多家议价取最低为准）
1、指标定义：通过1年时间供货价对标市场价10%差额；
2、计算公式：（金牌内部结算价-金牌对外采购价）/金牌对外采购价，以核算部门提供数据为准；
3、产品定义：铝框制品的加工品质提升，高定产品达成无孔自制工艺，零售达成有孔，基材可视面不露白工艺，但不需基材的自制工艺；
4、市场参考价：425元/㎡（10%差额价为468元/㎡）
（初算，以12月标准确立，多家议价取最低为准）G8执行组评分', 'G8执行组', '/', NULL, NULL, NULL UNION ALL
SELECT '任务型KPI', '11', '专项', 'G9-品质难点全攻克', NULL, '4%', '1.家装衣柜一次安装异常率1.34%
2.零售衣柜一次安装异常率1.59%
3.精装批次异常率1.72%
4.零售样柜一次安装异常率2.81%
5.家装样柜一次安装异常率1.75%
6.重点专项异常订单数（封边426/孔位163/弧形74）', NULL, '1.家装衣柜返修单数【制造责任】/家装总单量*100%
2.零售衣柜返修单数【制造责任】/零售总单量*100%
3.门墙返修单数【制造责任】/门墙总单量*100%
4.精装批量异常数【制造责任】/出货总批次数*100%
5.海外异常返修套数/出货套数*100%
6.零售样柜返修单数【制造责任】/零售样柜总单量*100%
7.家装样柜返修单数【制造责任】/家装样柜总单量*100%
8.各渠道异常项目返修单数
G9执行组评分', 'G9执行组', '刘溪', '1.家装衣柜一次安装异常率1.34% 
2.零售衣柜一次安装异常率1.59% 
3.精装批次异常率1.72% 
4.零售样柜一次安装异常率2.81% 
5.家装样柜一次安装异常率1.75% 
6.重点专项异常订单数（封边32/孔位10/弧形4）', NULL, NULL UNION ALL
SELECT '任务型KPI', '12', '专项', 'G10-数智双倍提效', NULL, '4%', '三维家5.0订单排料自动过单率≥60%', NULL, '1、5.0排料自动过单订单数/三维家5.0下单订单总数*100%
G10执行组评分', 'G10执行组', '葛玮', '5.50%', '21%', NULL UNION ALL
SELECT '任务型KPI', '13', '其他', '泗阳基地内部十大专项综合达成率', NULL, '20%', '根据十大专项实际项目得分加权合计每个项目占比10%', NULL, '指标得分=十大专项综合得分*20%', '人事安环', '张玲', '10%', NULL, NULL
) AS t
WHERE (SELECT COUNT(*) FROM base_operation_kpi_2026) = 0;
