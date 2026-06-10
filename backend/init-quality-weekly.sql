-- Quality Weekly Report Tables
-- Each sheet from the Excel becomes a page in the 基地品质周报 section

CREATE TABLE IF NOT EXISTS quality_weekly (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '序号',
    page_key VARCHAR(50) NOT NULL UNIQUE COMMENT '前端页面标识 (quality-weekly-1~16, quality-monthly)',
    sheet_name VARCHAR(100) NOT NULL COMMENT 'Sheet名称（中文）',
    table_headers TEXT NOT NULL COMMENT 'JSON数组：表格列头',
    table_data MEDIUMTEXT NOT NULL COMMENT 'JSON数组：表格数据行',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_page_key (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='品质周报/月报数据表';
