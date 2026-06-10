package com.dailypm.model;

public class QualityWeeklyRecord {
    private Integer id;
    private String pageKey;
    private String sheetName;
    private String tableHeaders;  // JSON string
    private String tableData;     // JSON string
    private String updatedAt;

    public QualityWeeklyRecord() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }

    public String getSheetName() { return sheetName; }
    public void setSheetName(String sheetName) { this.sheetName = sheetName; }

    public String getTableHeaders() { return tableHeaders; }
    public void setTableHeaders(String tableHeaders) { this.tableHeaders = tableHeaders; }

    public String getTableData() { return tableData; }
    public void setTableData(String tableData) { this.tableData = tableData; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
