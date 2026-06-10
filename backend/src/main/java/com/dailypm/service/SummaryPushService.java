package com.dailypm.service;

import com.dailypm.util.DingTalkWebhookUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SummaryPushService {

    private static final Logger log = LoggerFactory.getLogger(SummaryPushService.class);
    private static final DateTimeFormatter SQL_FMT  = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final QualityCheckService qualityCheckService;
    private final DeptRepairService deptRepairService;

    @Value("${dingtalk.webhook.url}")
    private String webhookUrl;

    @Value("${dingtalk.webhook.secret}")
    private String webhookSecret;

    @Value("${push.ymca013:1112}")
    private String ymca013;

    @Value("${push.dept-code:1112}")
    private String deptCode;

    public SummaryPushService(QualityCheckService qualityCheckService, DeptRepairService deptRepairService) {
        this.qualityCheckService = qualityCheckService;
        this.deptRepairService = deptRepairService;
    }

    // -------- 定时任务入口（使用配置默认值） --------

    public void pushYzadSummary() {
        pushYzadSummary(null, null);
    }

    public void pushQualitySummary() {
        pushQualitySummary(null);
    }

    public void pushRepairSummary() {
        pushRepairSummary(null);
    }

    // -------- 支持外部传参的实际实现 --------

    /**
     * 工序巡检汇总推送
     *
     * @param ymca013Param 课室编号，传 null 使用配置值 push.ymca013
     * @param ymdb002Param 起始时间（格式：yyyy-MM-dd HH:mm:ss），传 null 自动取当前时间前两小时
     */
    public void pushYzadSummary(String ymca013Param, String ymdb002Param) {
        String resolvedYmca013 = blank(ymca013Param) ? ymca013 : ymca013Param;

        LocalDateTime from;
        if (!blank(ymdb002Param)) {
            from = LocalDateTime.parse(ymdb002Param, SQL_FMT);
        } else {
            from = LocalDateTime.now().minusHours(2);
        }
        String ymdb002     = from.format(SQL_FMT);
        String displayFrom = from.format(TIME_FMT);
        String displayTo   = from.plusHours(2).format(TIME_FMT);

        try {
            List<Map<String, Object>> data = qualityCheckService.getYzadSummary(resolvedYmca013, ymdb002);
            if (data.isEmpty()) {
                log.info("yzad-summary 无数据，跳过推送（ymca013={}, ymdb002={}）", resolvedYmca013, ymdb002);
                return;
            }
            String title   = "班组产量查询 " + displayFrom + "~" + displayTo;
            String content = buildYzadContent(data, resolvedYmca013, displayFrom, displayTo);
            DingTalkWebhookUtil.sendMarkdown(webhookUrl, webhookSecret, title, content);
            log.info("yzad-summary 推送成功，ymca013={}, 时段 {}~{}", resolvedYmca013, displayFrom, displayTo);
        } catch (Exception e) {
            log.error("yzad-summary 推送失败: {}", e.getMessage(), e);
        }
    }

    /**
     * 今日质量汇总推送
     *
     * @param ymca013Param 课室编号，传 null 使用配置值 push.ymca013
     */
    public void pushQualitySummary(String ymca013Param) {
        String resolvedYmca013 = blank(ymca013Param) ? ymca013 : ymca013Param;
        String today = LocalDateTime.now().format(DATE_FMT);
        try {
            Map<String, Object> data = qualityCheckService.getQualitySummary(resolvedYmca013);
            String title   = "一次交验合格率 " + today;
            String content = buildQualityContent(data, resolvedYmca013, today);
            DingTalkWebhookUtil.sendMarkdown(webhookUrl, webhookSecret, title, content);
            log.info("quality-summary 推送成功，ymca013={}, 日期 {}", resolvedYmca013, today);
        } catch (Exception e) {
            log.error("quality-summary 推送失败: {}", e.getMessage(), e);
        }
    }

    /**
     * 今日返修汇总推送
     *
     * @param deptCodeParam 部门编码，传 null 使用配置值 push.dept-code
     */
    public void pushRepairSummary(String deptCodeParam) {
        String resolvedDeptCode = blank(deptCodeParam) ? deptCode : deptCodeParam;
        String today = LocalDateTime.now().format(DATE_FMT);
        try {
            Map<String, Object> data = deptRepairService.getRepairSummary(resolvedDeptCode);
            String title   = "内部返修重做数据 " + today;
            String content = buildRepairContent(data, today);
            DingTalkWebhookUtil.sendMarkdown(webhookUrl, webhookSecret, title, content);
            log.info("repair-summary 推送成功，deptCode={}, 日期 {}", resolvedDeptCode, today);
        } catch (Exception e) {
            log.error("repair-summary 推送失败: {}", e.getMessage(), e);
        }
    }

    // -------- 消息内容构建 --------

    private String buildYzadContent(List<Map<String, Object>> data, String resolvedYmca013,
                                    String from, String to) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 班组产量查询\n");
        sb.append("**课室**：").append(resolvedYmca013)
          .append(" | **时段**：").append(from).append(" ~ ").append(to).append("\n\n");

        for (String processCode : new String[]{"W001", "W007"}) {
            List<Map<String, Object>> group = data.stream()
                .filter(row -> processCode.equals(strVal(row, "YMKE003")))
                .collect(Collectors.toList());
            if (group.isEmpty()) continue;

            sb.append("**").append(processCode).append(" 工序：**\n");
            for (Map<String, Object> row : group) {
                String proc  = strVal(row, "YZAD003");
                String type  = strVal(row, "YZGB003");
                Object total = row.get("TOTAL");
                Object check = row.get("YMCA025");
                sb.append("- ").append(proc.isEmpty() ? "-" : proc);
                if (!type.isEmpty()) sb.append(" / ").append(type);
                sb.append(" — 生产：").append(total != null ? total : 0);
                sb.append("，检查：").append(check != null ? check : 0);
                sb.append("\n");
            }
            sb.append("\n");
        }

        sb.append("> 共 ").append(data.size()).append(" 条数据");
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private String buildQualityContent(Map<String, Object> data, String resolvedYmca013, String today) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 一次交验合格率\n");
        sb.append("**日期**：").append(today)
          .append(" | **课室**：").append(resolvedYmca013).append("\n\n");
        sb.append("- 检查套数：**").append(data.get("ymcacount")).append("**\n");
        sb.append("- 不良套数：**").append(data.get("yqbqtaoshu")).append("**\n");
        sb.append("- 合格率：**").append(data.get("passRate")).append("**\n\n");

        List<Map<String, Object>> factors = (List<Map<String, Object>>) data.get("yzgb003");
        if (factors != null && !factors.isEmpty()) {
            sb.append("**前三不良因素：**\n");
            int rank = 1;
            for (Map<String, Object> f : factors) {
                String name = strVal(f, "YZGB003");
                Object cnt  = f.get("YQBQTOTAL");
                sb.append(rank++).append(". ")
                  .append(name.isEmpty() ? "（未知）" : name);
                if (cnt != null) sb.append("（").append(cnt).append("次）");
                sb.append("\n");
            }
        }
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private String buildRepairContent(Map<String, Object> data, String today) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 内部返修重做数据\n");
        sb.append("**日期**：").append(today)
          .append(" | **部门**：").append(data.get("deptCode")).append("\n\n");
        sb.append("- 总返修数：**").append(data.get("totalCount")).append("**\n");
        sb.append("- 空描述条数：").append(data.get("emptyDescCount")).append("\n");
        sb.append("- 自互检拦截率：**").append(data.get("interceptionRate")).append("**\n\n");

        Map<String, List<String>> topWorkers = (Map<String, List<String>>) data.get("topWorkers");
        if (topWorkers != null && !topWorkers.isEmpty()) {
            sb.append("**各工序前2报工人：**\n");
            for (Map.Entry<String, List<String>> entry : topWorkers.entrySet()) {
                List<String> workers = entry.getValue();
                sb.append("- ").append(entry.getKey()).append("：");
                sb.append(workers.isEmpty() ? "暂无数据" : String.join("、", workers));
                sb.append("\n");
            }
        }
        return sb.toString();
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private static String strVal(Map<String, Object> row, String key) {
        Object val = row.get(key);
        return val == null ? "" : val.toString().trim();
    }
}