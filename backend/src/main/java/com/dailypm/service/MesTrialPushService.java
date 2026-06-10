package com.dailypm.service;

import com.dailypm.util.DingTalkUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * MES试组装定时推送服务
 * 复用与前端完全一致的"板件条码前缀汇总"聚合逻辑，并支持 mes_room_override 覆盖值
 */
@Service
public class MesTrialPushService {

    private static final Logger log = LoggerFactory.getLogger(MesTrialPushService.class);

    private static final List<String> MES_PUSH_USERS = List.of("2019109037", "202603020026", "2020039037");

    private static final List<String> MES_FIXED_ORDER =
        List.of("1101", "1021", "1112", "1126", "1088", "YC017", "YC008", "物流课");

    private static final Map<String, String> MES_ROOM_NAMES;
    private static final Map<String, String> MES_ROOM_TARGETS;
    private static final Map<String, String> MES_GROUP_ALIAS;

    static {
        MES_ROOM_NAMES = new LinkedHashMap<>();
        MES_ROOM_NAMES.put("1101", "衣柜3课");
        MES_ROOM_NAMES.put("1021", "制一课2车间");
        MES_ROOM_NAMES.put("1112", "制七课");
        MES_ROOM_NAMES.put("1126", "木门分厂");
        MES_ROOM_NAMES.put("木门", "木门分厂");
        MES_ROOM_NAMES.put("1088", "衣柜2课");
        MES_ROOM_NAMES.put("YC017", "技术课");
        MES_ROOM_NAMES.put("YC008", "排料课");
        MES_ROOM_NAMES.put("物流课", "物流课");

        MES_ROOM_TARGETS = new LinkedHashMap<>();
        MES_ROOM_TARGETS.put("1101", "89.00%");
        MES_ROOM_TARGETS.put("1021", "96.60%");
        MES_ROOM_TARGETS.put("1112", "89.00%");
        MES_ROOM_TARGETS.put("1126", "98.50%");
        MES_ROOM_TARGETS.put("木门", "98.50%");
        MES_ROOM_TARGETS.put("1088", "89.00%");
        MES_ROOM_TARGETS.put("YC017", "98.50%");
        MES_ROOM_TARGETS.put("YC008", "98.50%");
        MES_ROOM_TARGETS.put("物流课", "98.50%");

        MES_GROUP_ALIAS = new HashMap<>();
        MES_GROUP_ALIAS.put("YC007", "物流课");
        MES_GROUP_ALIAS.put("YC028", "物流课");
        MES_GROUP_ALIAS.put("YC101", "物流课");
    }

    @Value("${dingtalk.robot.client-id}")
    private String dingClientId;

    @Value("${dingtalk.robot.client-secret}")
    private String dingClientSecret;

    private final JdbcTemplate oracleJdbcTemplate;
    private final JdbcTemplate mysqlJdbcTemplate;

    public MesTrialPushService(
            @Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate,
            JdbcTemplate mysqlJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
        this.mysqlJdbcTemplate = mysqlJdbcTemplate;
    }

    /**
     * 推送前一天的 MES试组装数据（定时任务调用）
     */
    public void pushToday() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        String dateLabel = yesterday.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        String monthKey  = yesterday.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        try {
            // 查询前一天数据（TRUNC(SYSDATE)-1）
            String sql =
                "SELECT ka.CSKA003 课室, ka.CSKA001 板件条码, ka.CSKA004 是否正常 " +
                "FROM MESDATA.CSKA_F ka " +
                "WHERE TRUNC(ka.CSKACRTDT) = TRUNC(SYSDATE) - 1 " +
                "AND (" +
                "  (ka.CSKA003 = '1021' AND ka.CSKA002 LIKE 'DD%') " +
                "  OR (ka.CSKA003 IN ('1112','1101','1088') AND ka.CSKA002 LIKE 'WD%') " +
                "  OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') " +
                "  OR (ka.CSKA003 IN ('YC017','YC008','YC007','YC028','YC101') AND " +
                "      (ka.CSKA002 LIKE 'WD%' OR ka.CSKA002 LIKE 'MD%' OR ka.CSKA002 LIKE 'DD%')) " +
                ")";
            List<Map<String, Object>> rawRows = oracleJdbcTemplate.queryForList(sql);

            // 读取本月 override 覆盖值
            Map<String, Map<String, Object>> overrideMap = buildOverrideMap(monthKey);

            // 聚合并推送
            doPush(rawRows, overrideMap, dateLabel);
            log.info("MES试组装定时推送成功，数据日期：{}", dateLabel);
        } catch (Exception e) {
            log.error("MES试组装定时推送失败: {}", e.getMessage(), e);
        }
    }

    /**
     * 聚合数据并通过钉钉一对一发送
     */
    private void doPush(List<Map<String, Object>> rawRows,
                        Map<String, Map<String, Object>> overrideMap,
                        String dateRange) throws Exception {

        // ---- 与前端完全一致的"板件条码前缀汇总"聚合逻辑 ----
        // groups[ke] = [count, abnormal]
        Map<String, int[]> groups = new LinkedHashMap<>();
        // 每个课室拥有的板件条码前缀集合
        Map<String, Set<String>> roomPrefixes = new LinkedHashMap<>();
        // 全局：每个前缀对应的总行数
        Map<String, Integer> prefixTotals = new HashMap<>();

        for (Map<String, Object> row : rawRows) {
            String rawKe = row.get("课室") != null ? row.get("课室").toString().trim() : "";
            String ke = MES_GROUP_ALIAS.getOrDefault(rawKe, rawKe);

            groups.computeIfAbsent(ke, k -> new int[]{0, 0});
            roomPrefixes.computeIfAbsent(ke, k -> new HashSet<>());
            groups.get(ke)[0]++;

            if ("N".equals(row.get("是否正常") != null ? row.get("是否正常").toString().trim() : ""))
                groups.get(ke)[1]++;

            String bj = row.get("板件条码") != null ? row.get("板件条码").toString().trim() : "";
            if (bj.length() >= 2) {
                String prefix = bj.substring(0, 2).toUpperCase();
                roomPrefixes.get(ke).add(prefix);
                prefixTotals.merge(prefix, 1, Integer::sum);
            }
        }

        // 固定课室始终显示
        for (String ke : MES_FIXED_ORDER) {
            groups.putIfAbsent(ke, new int[]{0, 0});
            roomPrefixes.putIfAbsent(ke, new HashSet<>());
        }

        // 固定顺序 + 额外课室追加
        List<String> orderedKeys = new ArrayList<>(MES_FIXED_ORDER);
        for (String ke : groups.keySet()) {
            if (!MES_FIXED_ORDER.contains(ke)) orderedKeys.add(ke);
        }

        // ---- 构建消息内容 ----
        StringBuilder content = new StringBuilder();
        content.append("## MES试组装\n\n");
        content.append("> ").append(dateRange).append("\n\n");
        content.append("**课室 | 试装单数 | 异常单数 | 合格率 | 指标**\n\n");

        int totalCount = 0, totalAbnormal = 0;

        for (String ke : orderedKeys) {
            int[] g = groups.get(ke);
            Set<String> prefixes = roomPrefixes.get(ke);

            // 前缀汇总计数（与前端 keCount 逻辑一致）
            int keCount = prefixes.stream()
                .mapToInt(p -> prefixTotals.getOrDefault(p, 0))
                .sum();
            if (keCount == 0) keCount = g[0];

            totalCount += keCount;
            totalAbnormal += g[1];

            double rateNum = keCount > 0 ? (1.0 - (double) g[1] / keCount) * 100 : -1;
            String rate    = rateNum >= 0 ? String.format("%.2f%%", rateNum) : "-";
            String target  = MES_ROOM_TARGETS.getOrDefault(ke, "-");
            String displayName = MES_ROOM_NAMES.getOrDefault(ke, ke);

            // 应用 override 覆盖值（与页面显示保持一致）
            Map<String, Object> ov = overrideMap.getOrDefault(ke, Collections.emptyMap());
            String dispCount    = ovStr(ov, "display_count",    String.valueOf(keCount));
            String dispAbnormal = ovStr(ov, "display_abnormal", String.valueOf(g[1]));
            String dispRate     = ovStr(ov, "display_rate",     rate);
            String dispTarget   = ovStr(ov, "display_target",   target);

            boolean hasRate = !"-".equals(dispRate) && !dispRate.isBlank();
            boolean meetsTarget = false;
            if (hasRate) {
                try {
                    meetsTarget = Double.parseDouble(dispRate.replace("%", ""))
                        >= Double.parseDouble(dispTarget.replace("%", ""));
                } catch (Exception ignored) {}
            }

            content.append("- **").append(displayName).append("**：")
                .append(dispCount).append("单，异常").append(dispAbnormal).append("单，")
                .append("合格率 **").append(dispRate).append("**（指标 ").append(dispTarget).append("）");
            if (hasRate) content.append(meetsTarget ? " ✅" : " ❌");
            content.append("\n");
        }

        double overallRate = totalCount > 0 ? (1.0 - (double) totalAbnormal / totalCount) * 100 : -1;
        content.append("\n---\n");
        content.append("**综合**：试装 **").append(totalCount).append("** 单，")
            .append("异常 **").append(totalAbnormal).append("** 单，")
            .append("合格率 **")
            .append(overallRate >= 0 ? String.format("%.2f%%", overallRate) : "-")
            .append("**（指标 90.00%）");

        DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS, "MES试组装", content.toString());
    }

    /**
     * 推送前一天所有课室的试组装明细（定时任务调用，日期固定为昨天）
     */
    public void pushAllRoomsDetailYesterday() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        String date = yesterday.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        doPushAllRoomsDetail(date, date, date);
    }

    /**
     * 推送指定日期范围的所有课室试组装明细（手动触发调用）
     */
    public void pushAllRoomsDetailForRange(String startDate, String endDate) {
        String dateLabel = startDate.equals(endDate) ? startDate : startDate + " ~ " + endDate;
        doPushAllRoomsDetail(startDate, endDate, dateLabel);
    }

    private void doPushAllRoomsDetail(String startDate, String endDate, String dateLabel) {
        try {
            String sql =
                "SELECT " +
                "    CASE WHEN ka.CSKA003 IN ('YC007','YC028','YC101') THEN '物流课' ELSE ka.CSKA003 END AS 课室, " +
                "    ka.CSKA001 AS 板件条码, " +
                "    CASE WHEN ka.CSKA004 = 'N' THEN '有异常' WHEN ka.CSKA004 = 'Y' THEN '无异常' ELSE ka.CSKA004 END AS 有无异常, " +
                "    kb.CSKB004 AS 工序, " +
                "    kb.CSKB005 AS 异常原因, " +
                "    ka.CSKACRTDT AS 创建时间 " +
                "FROM MESDATA.CSKA_F ka " +
                "LEFT JOIN MESDATA.CSKB_F kb ON ka.CSKADOCNO = kb.CSKBDOCNO " +
                "WHERE (" +
                "    (ka.CSKA003 IN ('1112','YC017','YC008','1088','1101','YC028','YC101','YC007') AND ka.CSKA002 LIKE 'WD%') " +
                "    OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') " +
                "    OR (ka.CSKA003 = '1021' AND ka.CSKA002 LIKE 'DD%') " +
                ") AND ka.CSKA004 = 'N' " +
                "AND TRUNC(ka.CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD') " +
                "AND TRUNC(ka.CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD') " +
                "ORDER BY ka.CSKA003, ka.CSKACRTDT DESC";

            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, startDate, endDate);

            // 按课室分组
            Map<String, List<Map<String, Object>>> byRoom = new LinkedHashMap<>();
            for (String ke : MES_FIXED_ORDER) byRoom.put(ke, new ArrayList<>());
            for (Map<String, Object> row : rows) {
                String ke = row.get("课室") != null ? row.get("课室").toString() : "";
                byRoom.computeIfAbsent(ke, k -> new ArrayList<>()).add(row);
            }

            Map<String, String> gongxuMap = Map.of("1", "开料", "2", "封边", "3", "排钻");

            StringBuilder content = new StringBuilder();
            content.append("## 所有课室 - 试组装异常明细\n\n");
            content.append("> ").append(dateLabel).append("\n\n");
            content.append("共 **").append(rows.size()).append("** 条异常记录\n\n");

            // 各课室汇总
            content.append("**各课室汇总：**\n\n");
            for (String ke : MES_FIXED_ORDER) {
                List<Map<String, Object>> roomRows = byRoom.getOrDefault(ke, List.of());
                if (roomRows.isEmpty()) continue;
                content.append("- **").append(MES_ROOM_NAMES.getOrDefault(ke, ke)).append("**：")
                    .append(roomRows.size()).append("条\n");
            }

            // 各课室明细（每课室最多展示 10 条）
            content.append("\n**明细记录：**\n\n");
            for (String ke : MES_FIXED_ORDER) {
                List<Map<String, Object>> roomRows = byRoom.getOrDefault(ke, List.of());
                if (roomRows.isEmpty()) continue;
                content.append("**").append(MES_ROOM_NAMES.getOrDefault(ke, ke)).append("**\n");
                int limit = Math.min(roomRows.size(), 10);
                for (int i = 0; i < limit; i++) {
                    Map<String, Object> r = roomRows.get(i);
                    String barcode   = r.get("板件条码") != null ? r.get("板件条码").toString() : "-";
                    String gongxuRaw = r.get("工序") != null ? r.get("工序").toString() : "";
                    String gongxu    = gongxuMap.getOrDefault(gongxuRaw, gongxuRaw.isEmpty() ? "-" : gongxuRaw);
                    String reason    = r.get("异常原因") != null && !r.get("异常原因").toString().isBlank()
                                       ? r.get("异常原因").toString() : "-";
                    Object timeObj   = r.get("创建时间");
                    String time      = timeObj != null
                                       ? timeObj.toString().replace("T", " ").substring(0, Math.min(19, timeObj.toString().length()))
                                       : "-";
                    content.append("- ").append(barcode)
                           .append(" | ").append(gongxu)
                           .append(" | ").append(reason)
                           .append(" | ").append(time).append("\n");
                }
                if (roomRows.size() > 10) {
                    content.append("  *...共 ").append(roomRows.size()).append(" 条*\n");
                }
                content.append("\n");
            }

            DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS, "所有课室试组装异常明细", content.toString());
            log.info("所有课室明细推送成功，日期：{}，共{}条", dateLabel, rows.size());
        } catch (Exception e) {
            log.error("所有课室明细推送失败: {}", e.getMessage(), e);
        }
    }

    private Map<String, Map<String, Object>> buildOverrideMap(String monthKey) {
        try {
            List<Map<String, Object>> list = mysqlJdbcTemplate.queryForList(
                "SELECT * FROM mes_room_override WHERE month_key = ?", monthKey);
            Map<String, Map<String, Object>> map = new HashMap<>();
            for (Map<String, Object> row : list) {
                String rc = row.get("room_code") != null ? row.get("room_code").toString() : "";
                if (!rc.isBlank()) map.put(rc, row);
            }
            return map;
        } catch (Exception e) {
            log.warn("读取 mes_room_override 失败（忽略）: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    private static String ovStr(Map<String, Object> ov, String field, String fallback) {
        Object val = ov.get(field);
        return (val != null && !val.toString().isBlank()) ? val.toString() : fallback;
    }
}
