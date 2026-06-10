-- DailyProjectManage Database Init
CREATE DATABASE IF NOT EXISTS dailyprojectmanage DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE dailyprojectmanage;

CREATE TABLE IF NOT EXISTS daily_kpi (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '序号',
    indicator_type VARCHAR(255) NOT NULL DEFAULT '' COMMENT '指标类型',
    kpi_name VARCHAR(255) NOT NULL DEFAULT '' COMMENT '数值型KPI名称',
    calculation_formula TEXT COMMENT '计算公式',
    weight_monthly DECIMAL(10, 4) DEFAULT 0 COMMENT '权重月度',
    weight_annual DECIMAL(10, 4) DEFAULT 0 COMMENT '权重年度',
    annual_actual_value DECIMAL(15, 4) DEFAULT 0 COMMENT '年实际值',
    annual_baseline_value DECIMAL(15, 4) DEFAULT 0 COMMENT '年度底线值',
    annual_achievement_value DECIMAL(15, 4) DEFAULT 0 COMMENT '年度达成值',
    annual_challenge_value DECIMAL(15, 4) DEFAULT 0 COMMENT '年度挑战值',
    monthly_baseline_value DECIMAL(15, 4) DEFAULT 0 COMMENT '月底线值',
    monthly_achievement_value DECIMAL(15, 4) DEFAULT 0 COMMENT '月达成值',
    monthly_challenge_value DECIMAL(15, 4) DEFAULT 0 COMMENT '月挑战值',
    current_status VARCHAR(500) DEFAULT '' COMMENT '目前状况',
    is_current_month_completed VARCHAR(50) DEFAULT '' COMMENT '当月是否完成',
    difference DECIMAL(15, 4) DEFAULT 0 COMMENT '差异',
    achievement_rate VARCHAR(50) DEFAULT '' COMMENT '达成率',
    score DECIMAL(10, 2) DEFAULT 0 COMMENT '得分'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Daily KPI管理表';

-- Sample data
INSERT INTO daily_kpi (indicator_type, kpi_name, calculation_formula, weight_monthly, weight_annual) VALUES
('财务指标', '营业收入', '主营业务收入+其他业务收入', 10.0000, 10.0000),
('财务指标', '净利润', '营业收入-营业成本-费用', 15.0000, 15.0000),
('客户指标', '客户满意度', '满意客户数/总客户数×100%', 10.0000, 10.0000),
('内部流程', '生产效率', '实际产量/标准产量×100%', 10.0000, 10.0000),
('学习成长', '员工培训完成率', '已完成培训人数/计划培训人数×100%', 5.0000, 5.0000);
