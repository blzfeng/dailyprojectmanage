package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.util.DingTalkUtil;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/mes")
public class MesTrialAssemblyController {

    private static final Logger log = LoggerFactory.getLogger(MesTrialAssemblyController.class);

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
    private final NamedParameterJdbcTemplate namedOracleTemplate;
    private final com.dailypm.service.MesTrialPushService mesTrialPushService;

    private static final Set<String> ALLOWED_OVERRIDE_FIELDS = Set.of(
        "display_count", "display_abnormal", "display_rate",
        "display_target", "display_time", "display_gongxu", "display_buliang"
    );

    // 主查询：按订单号去重统计各课室试装单数与异常单数
    private static final String MES_TRIAL_SQL =
        "WITH order_stats AS ( " +
        "    SELECT " +
        "        CASE " +
        "            WHEN CSKA002 LIKE 'WD%' THEN 'WD' " +
        "            WHEN CSKA002 LIKE 'MD%' THEN 'MD' " +
        "            WHEN CSKA002 LIKE 'DD%' THEN 'DD' " +
        "        END AS prefix, " +
        "        COUNT(DISTINCT CSKA002) AS total_orders " +
        "    FROM MESDATA.CSKA_F " +
        "    WHERE (CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%') " +
        "      AND (TRUNC(CSKACRTDT) >= TO_DATE(:startDate, 'YYYY-MM-DD') OR :startDate IS NULL) " +
        "      AND (TRUNC(CSKACRTDT) <= TO_DATE(:endDate,   'YYYY-MM-DD') OR :endDate   IS NULL) " +
        "    GROUP BY " +
        "        CASE " +
        "            WHEN CSKA002 LIKE 'WD%' THEN 'WD' " +
        "            WHEN CSKA002 LIKE 'MD%' THEN 'MD' " +
        "            WHEN CSKA002 LIKE 'DD%' THEN 'DD' " +
        "        END " +
        "), " +
        "detail AS ( " +
        "    SELECT " +
        "        CASE WHEN ka.CSKA003 IN ('YC007','YC028','YC101') THEN '物流课' " +
        "             ELSE ka.CSKA003 END AS 课室, " +
        "        ka.CSKA002 AS 订单号, " +
        "        ka.CSKA004 AS 是否正常 " +
        "    FROM MESDATA.CSKA_F ka " +
        "    WHERE 1=1 " +
        "      AND (TRUNC(ka.CSKACRTDT) >= TO_DATE(:startDate, 'YYYY-MM-DD') OR :startDate IS NULL) " +
        "      AND (TRUNC(ka.CSKACRTDT) <= TO_DATE(:endDate,   'YYYY-MM-DD') OR :endDate   IS NULL) " +
        "      AND ( " +
        "          (ka.CSKA003 IN ('1112','YC017','YC008','1088','1101','YC028','YC101','YC007') AND ka.CSKA002 LIKE 'WD%') " +
        "          OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') " +
        "          OR (ka.CSKA003 = '1021' AND ka.CSKA002 LIKE 'DD%') " +
        "      ) " +
        "), " +
        "abnormal AS ( " +
        "    SELECT 课室, COUNT(DISTINCT 订单号) AS abnormal_orders " +
        "    FROM detail WHERE 是否正常 = 'N' " +
        "    GROUP BY 课室 " +
        ") " +
        "SELECT " +
        "    d.课室, " +
        "    CASE " +
        "        WHEN d.课室 IN ('1112','YC017','YC008','1088','1101','物流课') " +
        "            THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'WD'), 0) " +
        "        WHEN d.课室 = '1126' " +
        "            THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'MD'), 0) " +
        "        WHEN d.课室 = '1021' " +
        "            THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'DD'), 0) " +
        "        ELSE 0 " +
        "    END AS 试装单数, " +
        "    NVL(a.abnormal_orders, 0) AS 异常单数, " +
        "    ROUND( " +
        "        (CASE " +
        "            WHEN d.课室 IN ('1112','YC017','YC008','1088','1101','物流课') " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'WD'), 0) " +
        "            WHEN d.课室 = '1126' " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'MD'), 0) " +
        "            WHEN d.课室 = '1021' " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'DD'), 0) " +
        "            ELSE 0 " +
        "        END - NVL(a.abnormal_orders, 0)) * 100.0 " +
        "        / NULLIF(CASE " +
        "            WHEN d.课室 IN ('1112','YC017','YC008','1088','1101','物流课') " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'WD'), 0) " +
        "            WHEN d.课室 = '1126' " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'MD'), 0) " +
        "            WHEN d.课室 = '1021' " +
        "                THEN NVL((SELECT total_orders FROM order_stats WHERE prefix = 'DD'), 0) " +
        "            ELSE 0 " +
        "        END, 0), 2 " +
        "    ) AS 合格率 " +
        "FROM (SELECT DISTINCT 课室 FROM detail) d " +
        "LEFT JOIN abnormal a ON d.课室 = a.课室 " +
        "ORDER BY d.课室";

    public MesTrialAssemblyController(
            @Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate,
            JdbcTemplate mysqlJdbcTemplate,
            com.dailypm.service.MesTrialPushService mesTrialPushService) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
        this.mysqlJdbcTemplate = mysqlJdbcTemplate;
        this.namedOracleTemplate = new NamedParameterJdbcTemplate(oracleJdbcTemplate.getDataSource());
        this.mesTrialPushService = mesTrialPushService;
    }

    @PostConstruct
    public void init() {
        try {
            mysqlJdbcTemplate.execute(
                "CREATE TABLE IF NOT EXISTS mes_room_override (" +
                "id INT AUTO_INCREMENT PRIMARY KEY, " +
                "month_key VARCHAR(7) NOT NULL, " +
                "room_code VARCHAR(20) NOT NULL, " +
                "display_count VARCHAR(100), " +
                "display_abnormal VARCHAR(100), " +
                "display_rate VARCHAR(100), " +
                "display_target VARCHAR(100), " +
                "display_time VARCHAR(100), " +
                "display_gongxu TEXT, " +
                "display_buliang TEXT, " +
                "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, " +
                "UNIQUE KEY uk_month_room (month_key, room_code))");
        } catch (Exception ignored) {}
    }

    @GetMapping("/trial-assembly")
    public ResponseEntity<ApiResponse> getTrialAssemblyData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            boolean hasStart = startDate != null && !startDate.isBlank();
            boolean hasEnd   = endDate   != null && !endDate.isBlank();

            // Oracle JDBC 不支持 null 值的 ? IS NULL 推断，改为按需拼接条件
            // dc1 用于 order_stats / order_stats_all（无表别名），dc2 用于 detail（ka. 前缀）
            String dc1 = (hasStart ? " AND TRUNC(CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD')" : "")
                       + (hasEnd   ? " AND TRUNC(CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD')" : "");
            String dc2 = (hasStart ? " AND TRUNC(ka.CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD')" : "")
                       + (hasEnd   ? " AND TRUNC(ka.CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD')" : "");

            String sql =
                "WITH order_stats AS ( " +
                "    SELECT CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD' " +
                "                WHEN CSKA002 LIKE 'MD%' THEN 'MD' " +
                "                WHEN CSKA002 LIKE 'DD%' THEN 'DD' END AS prefix, " +
                "           COUNT(DISTINCT CSKA002) AS total_orders " +
                "    FROM MESDATA.CSKA_F " +
                "    WHERE (CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%')" + dc1 +
                "    GROUP BY CASE WHEN CSKA002 LIKE 'WD%' THEN 'WD' " +
                "                  WHEN CSKA002 LIKE 'MD%' THEN 'MD' " +
                "                  WHEN CSKA002 LIKE 'DD%' THEN 'DD' END " +
                "), " +
                "order_stats_all AS ( " +
                "    SELECT COUNT(DISTINCT CSKA002) AS total_orders_all " +
                "    FROM MESDATA.CSKA_F " +
                "    WHERE (CSKA002 LIKE 'WD%' OR CSKA002 LIKE 'MD%' OR CSKA002 LIKE 'DD%')" + dc1 +
                "), " +
                "all_classrooms AS ( " +
                "    SELECT '1112'  AS 课室, 'WD'  AS prefix, 'single' AS stat_type FROM DUAL UNION ALL " +
                "    SELECT 'YC017', 'ALL' AS prefix, 'all'    AS stat_type FROM DUAL UNION ALL " +
                "    SELECT 'YC008', 'ALL' AS prefix, 'all'    AS stat_type FROM DUAL UNION ALL " +
                "    SELECT '1088',  'WD'  AS prefix, 'single' AS stat_type FROM DUAL UNION ALL " +
                "    SELECT '1101',  'WD'  AS prefix, 'single' AS stat_type FROM DUAL UNION ALL " +
                "    SELECT '物流课','WD'  AS prefix, 'single' AS stat_type FROM DUAL UNION ALL " +
                "    SELECT '1126',  'MD'  AS prefix, 'single' AS stat_type FROM DUAL UNION ALL " +
                "    SELECT '1021',  'DD'  AS prefix, 'single' AS stat_type FROM DUAL " +
                "), " +
                "detail AS ( " +
                "    SELECT CASE WHEN ka.CSKA003 IN ('YC007','YC028','YC101') THEN '物流课' " +
                "                ELSE ka.CSKA003 END AS 课室, " +
                "           ka.CSKA002 AS 订单号, ka.CSKA004 AS 是否正常 " +
                "    FROM MESDATA.CSKA_F ka " +
                "    WHERE 1=1" + dc2 +
                "      AND ((ka.CSKA003 IN ('1112','YC017','YC008','1088','1101','YC028','YC101','YC007') AND ka.CSKA002 LIKE 'WD%') " +
                "           OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') " +
                "           OR (ka.CSKA003 = '1021' AND ka.CSKA002 LIKE 'DD%')) " +
                "), " +
                "abnormal AS ( " +
                "    SELECT 课室, COUNT(DISTINCT 订单号) AS abnormal_orders " +
                "    FROM detail WHERE 是否正常 = 'N' GROUP BY 课室 " +
                ") " +
                "SELECT c.课室, " +
                "    CASE WHEN c.stat_type = 'all' THEN NVL(os_all.total_orders_all, 0) " +
                "         ELSE NVL(os.total_orders, 0) END AS 试装单数, " +
                "    NVL(a.abnormal_orders, 0) AS 异常单数, " +
                "    ROUND( " +
                "        (CASE WHEN c.stat_type = 'all' THEN NVL(os_all.total_orders_all, 0) " +
                "              ELSE NVL(os.total_orders, 0) END " +
                "         - NVL(a.abnormal_orders, 0)) * 100.0 " +
                "        / NULLIF(CASE WHEN c.stat_type = 'all' THEN NVL(os_all.total_orders_all, 0) " +
                "                      ELSE NVL(os.total_orders, 0) END, 0), 2) AS 合格率 " +
                "FROM all_classrooms c " +
                "LEFT JOIN order_stats os ON c.prefix = os.prefix AND c.stat_type = 'single' " +
                "CROSS JOIN order_stats_all os_all " +
                "LEFT JOIN abnormal a ON c.课室 = a.课室 " +
                "ORDER BY c.课室";

            // 参数顺序：order_stats → order_stats_all → detail，各传一次 startDate/endDate
            List<Object> params = new ArrayList<>();
            if (hasStart) params.add(startDate);
            if (hasEnd)   params.add(endDate);
            // order_stats_all 同样的日期条件
            if (hasStart) params.add(startDate);
            if (hasEnd)   params.add(endDate);
            // detail 日期条件
            if (hasStart) params.add(startDate);
            if (hasEnd)   params.add(endDate);

            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, params.toArray());
            return ResponseEntity.ok(ApiResponse.ok(rows, "查询成功，共 " + rows.size() + " 条课室记录"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("MES试组装数据查询失败: " + e.getMessage()));
        }
    }

    @GetMapping("/room-overrides")
    public ResponseEntity<ApiResponse> getRoomOverrides(@RequestParam(required = false) String month) {
        try {
            String sql = "SELECT * FROM mes_room_override" +
                (month != null && !month.isBlank() ? " WHERE month_key = ?" : "");
            List<Map<String, Object>> rows = (month != null && !month.isBlank())
                ? mysqlJdbcTemplate.queryForList(sql, month)
                : mysqlJdbcTemplate.queryForList(sql);
            return ResponseEntity.ok(ApiResponse.ok(rows));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/room-overrides/upsert")
    public ResponseEntity<ApiResponse> upsertRoomOverride(@RequestBody Map<String, String> body) {
        String monthKey  = body.get("monthKey");
        String roomCode  = body.get("roomCode");
        String fieldName = body.get("fieldName");
        String fieldValue = body.get("fieldValue");

        if (monthKey == null || monthKey.isBlank() || roomCode == null || roomCode.isBlank()
                || fieldName == null || !ALLOWED_OVERRIDE_FIELDS.contains(fieldName)) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("参数无效"));
        }
        try {
            String sql = "INSERT INTO mes_room_override (month_key, room_code, " + fieldName + ") " +
                "VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE " + fieldName + " = VALUES(" + fieldName + ")";
            mysqlJdbcTemplate.update(sql, monthKey, roomCode, fieldValue);
            return ResponseEntity.ok(ApiResponse.ok(null, "保存成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /**
     * 测试接口：浏览器直接访问触发推送（数据来自 Oracle 实时查询，不含 override 覆盖值）
     * GET /api/mes/push-summary
     * GET /api/mes/push-summary?startDate=2026-06-01&endDate=2026-06-03
     */
    @GetMapping("/push-summary")
    public ResponseEntity<ApiResponse> pushTrialSummaryGet(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            StringBuilder sql = new StringBuilder(
                "SELECT ka.CSKA003 课室, ka.CSKA004 是否正常 " +
                "FROM MESDATA.CSKA_F ka WHERE 1=1 AND (" +
                "  (ka.CSKA003 IN ('1125','1021') AND ka.CSKA002 LIKE 'DD%') " +
                "  OR (ka.CSKA003 IN ('1112','1101','1088') AND ka.CSKA002 LIKE 'WD%') " +
                "  OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') " +
                "  OR (ka.CSKA003 IN ('YC017','YC008','YC007','YC028','YC101') AND (ka.CSKA002 LIKE 'WD%' OR ka.CSKA002 LIKE 'MD%' OR ka.CSKA002 LIKE 'DD%')) " +
                ")"
            );
            List<Object> qp = new ArrayList<>();
            if (startDate != null && !startDate.isBlank()) { sql.append(" AND TRUNC(ka.CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD')"); qp.add(startDate); }
            if (endDate   != null && !endDate.isBlank())   { sql.append(" AND TRUNC(ka.CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD')"); qp.add(endDate);   }
            List<Map<String, Object>> rawRows = oracleJdbcTemplate.queryForList(sql.toString(), qp.toArray());

            Map<String, int[]> groups = new LinkedHashMap<>();
            for (Map<String, Object> row : rawRows) {
                String rawKe = row.get("课室") != null ? row.get("课室").toString().trim() : "";
                String ke = MES_GROUP_ALIAS.getOrDefault(rawKe, rawKe);
                groups.computeIfAbsent(ke, k -> new int[]{0, 0})[0]++;
                if ("N".equals(row.get("是否正常") != null ? row.get("是否正常").toString().trim() : ""))
                    groups.get(ke)[1]++;
            }
            for (String ke : MES_FIXED_ORDER) groups.putIfAbsent(ke, new int[]{0, 0});
            List<String> orderedKeys = new ArrayList<>(MES_FIXED_ORDER);
            groups.keySet().stream().filter(k -> !MES_FIXED_ORDER.contains(k)).forEach(orderedKeys::add);

            String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            String dateRange = startDate != null && !startDate.isBlank()
                ? startDate + (endDate != null && !endDate.isBlank() ? " ~ " + endDate : "") : today;

            StringBuilder content = new StringBuilder();
            content.append("## MES试组装\n\n> ").append(dateRange).append("\n\n");
            content.append("**课室 | 试装单数 | 异常单数 | 合格率 | 指标**\n\n");
            int totalCount = 0, totalAbnormal = 0;
            for (String ke : orderedKeys) {
                int[] g = groups.get(ke);
                totalCount += g[0]; totalAbnormal += g[1];
                double rn = g[0] > 0 ? (1.0 - (double) g[1] / g[0]) * 100 : -1;
                String rate = rn >= 0 ? String.format("%.2f%%", rn) : "-";
                String target = MES_ROOM_TARGETS.getOrDefault(ke, "-");
                boolean ok = false;
                try { ok = rn >= Double.parseDouble(target.replace("%", "")); } catch (Exception ignored) {}
                content.append("- **").append(MES_ROOM_NAMES.getOrDefault(ke, ke)).append("**：")
                    .append(g[0]).append("单，异常").append(g[1]).append("单，")
                    .append("合格率 **").append(rate).append("**（指标 ").append(target).append("）")
                    .append(rn >= 0 ? (ok ? " ✅" : " ❌") : "").append("\n");
            }
            double or2 = totalCount > 0 ? (1.0 - (double) totalAbnormal / totalCount) * 100 : -1;
            content.append("\n---\n**综合**：试装 **").append(totalCount).append("** 单，异常 **")
                .append(totalAbnormal).append("** 单，合格率 **")
                .append(or2 >= 0 ? String.format("%.2f%%", or2) : "-").append("**（指标 90.00%）");

            DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS, "MES试组装", content.toString());
            log.info("MES试组装 GET 推送成功");
            return ResponseEntity.ok(ApiResponse.ok(null, "MES试组装数据已推送给 " + MES_PUSH_USERS.size() + " 位用户"));
        } catch (Exception e) {
            log.error("MES试组装推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    /**
     * 正式推送接口：前端传入页面当前显示的聚合数据（含 override 覆盖值），确保与页面数据一致
     * POST /api/mes/push-summary
     * Body: { dateRange, rows:[{room,count,abnormal,rate,target}], totalCount, totalAbnormal, totalRate }
     */
    @PostMapping("/push-summary")
    public ResponseEntity<ApiResponse> pushTrialSummary(@RequestBody Map<String, Object> body) {
        try {
            String dateRange = String.valueOf(body.getOrDefault("dateRange",
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))));
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> rows = (List<Map<String, Object>>) body.get("rows");
            int totalCount    = ((Number) body.getOrDefault("totalCount", 0)).intValue();
            int totalAbnormal = ((Number) body.getOrDefault("totalAbnormal", 0)).intValue();
            String totalRate  = String.valueOf(body.getOrDefault("totalRate", "-"));

            if (rows == null || rows.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("rows 数据不能为空"));
            }

            StringBuilder content = new StringBuilder();
            content.append("## MES试组装\n\n");
            content.append("> ").append(dateRange).append("\n\n");
            content.append("**课室 | 试装单数 | 异常单数 | 合格率 | 指标**\n\n");

            for (Map<String, Object> row : rows) {
                String room     = String.valueOf(row.getOrDefault("room", ""));
                String count    = String.valueOf(row.getOrDefault("count", "0"));
                String abnormal = String.valueOf(row.getOrDefault("abnormal", "0"));
                String rate     = String.valueOf(row.getOrDefault("rate", "-"));
                String target   = String.valueOf(row.getOrDefault("target", "-"));

                boolean hasRate = !"-".equals(rate) && !rate.isBlank();
                boolean meetsTarget = false;
                if (hasRate) {
                    try {
                        double rn = Double.parseDouble(rate.replace("%", ""));
                        double tn = Double.parseDouble(target.replace("%", ""));
                        meetsTarget = rn >= tn;
                    } catch (Exception ignored) {}
                }
                content.append("- **").append(room).append("**：")
                    .append(count).append("单，异常").append(abnormal).append("单，")
                    .append("合格率 **").append(rate).append("**（指标 ").append(target).append("）");
                if (hasRate) content.append(meetsTarget ? " ✅" : " ❌");
                content.append("\n");
            }

            content.append("\n---\n");
            content.append("**综合**：试装 **").append(totalCount).append("** 单，")
                .append("异常 **").append(totalAbnormal).append("** 单，")
                .append("合格率 **").append(totalRate).append("**（指标 90.00%）");

            DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS, "MES试组装", content.toString());
            log.info("MES试组装推送成功，目标用户：{}", MES_PUSH_USERS);
            return ResponseEntity.ok(ApiResponse.ok(null, "MES试组装数据已推送给 " + MES_PUSH_USERS.size() + " 位用户"));
        } catch (Exception e) {
            log.error("MES试组装推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    /**
     * 明细页推送：推送指定课室的试组装明细记录到钉钉
     * POST /api/mes/push-detail
     * Body: { roomName, dateRange, totalCount, abnormalCount, records:[{barcode,gongxu,reason,time}] }
     */
    @PostMapping("/push-detail")
    public ResponseEntity<ApiResponse> pushRoomDetail(@RequestBody Map<String, Object> body) {
        try {
            String roomName      = String.valueOf(body.getOrDefault("roomName", "未知课室"));
            String dateRange     = String.valueOf(body.getOrDefault("dateRange",
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))));
            int totalCount    = ((Number) body.getOrDefault("totalCount",    0)).intValue();
            int abnormalCount = ((Number) body.getOrDefault("abnormalCount", 0)).intValue();

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> records = (List<Map<String, Object>>) body.get("records");

            StringBuilder content = new StringBuilder();
            content.append("## ").append(roomName).append(" - 试组装明细\n\n");
            content.append("> ").append(dateRange).append("\n\n");
            content.append("共 **").append(totalCount).append("** 条记录，异常 **")
                   .append(abnormalCount).append("** 条\n\n");

            if (records != null && !records.isEmpty()) {
                content.append("**明细记录：**\n\n");
                for (Map<String, Object> rec : records) {
                    String barcode = String.valueOf(rec.getOrDefault("barcode", "-"));
                    String gongxu  = String.valueOf(rec.getOrDefault("gongxu",  "-"));
                    String reason  = String.valueOf(rec.getOrDefault("reason",  "-"));
                    String time    = String.valueOf(rec.getOrDefault("time",    "-"));
                    content.append("- **").append(barcode).append("**")
                           .append(" | 工序：").append(gongxu)
                           .append(" | 异常原因：").append(reason)
                           .append(" | 时间：").append(time).append("\n");
                }
            } else {
                content.append("暂无明细记录\n");
            }

            DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS,
                roomName + " 试组装明细", content.toString());
            log.info("试组装明细推送成功，课室：{}，共{}条", roomName, totalCount);
            return ResponseEntity.ok(ApiResponse.ok(null,
                roomName + " 明细数据已推送给 " + MES_PUSH_USERS.size() + " 位用户"));
        } catch (Exception e) {
            log.error("试组装明细推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    @GetMapping("/push-all-rooms-detail/trigger")
    public ResponseEntity<ApiResponse> triggerAllRoomsDetailPush(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            if (startDate != null && !startDate.isBlank()) {
                String ed = (endDate != null && !endDate.isBlank()) ? endDate : startDate;
                mesTrialPushService.pushAllRoomsDetailForRange(startDate, ed);
                return ResponseEntity.ok(ApiResponse.ok(null, "所有课室明细推送已触发，日期：" + startDate + " ~ " + ed));
            } else {
                mesTrialPushService.pushAllRoomsDetailYesterday();
                return ResponseEntity.ok(ApiResponse.ok(null, "所有课室明细推送已触发（前一天数据）"));
            }
        } catch (Exception e) {
            log.error("触发所有课室明细推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("触发失败: " + e.getMessage()));
        }
    }

    @GetMapping("/all-rooms-detail")
    public ResponseEntity<ApiResponse> getAllRoomsDetail(
            @RequestParam(required = false) String roomCode,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            boolean hasStart = startDate != null && !startDate.isBlank();
            boolean hasEnd   = endDate   != null && !endDate.isBlank();
            boolean filterByRoom = roomCode != null && !roomCode.isBlank() && !"all".equals(roomCode);
            boolean isWuliuKe = "物流课".equals(roomCode);

            StringBuilder sql = new StringBuilder(
                "SELECT " +
                "    CASE WHEN ka.CSKA003 IN ('YC007','YC028','YC101') THEN '物流课' ELSE ka.CSKA003 END AS 课室, " +
                "    ka.CSKA001 AS 板件条码, " +
                "    CASE WHEN ka.CSKA004 = 'N' THEN '有异常' WHEN ka.CSKA004 = 'Y' THEN '无异常' ELSE ka.CSKA004 END AS 有无异常, " +
                "    kb.CSKB004 AS 工序, " +
                "    kb.CSKB005 AS 异常原因, " +
                "    ka.CSKACRTDT AS 创建时间 " +
                "FROM MESDATA.CSKA_F ka " +
                "LEFT JOIN MESDATA.CSKB_F kb ON ka.CSKADOCNO = kb.CSKBDOCNO " +
                "WHERE "
            );

            List<Object> params = new ArrayList<>();

            if (filterByRoom) {
                if (isWuliuKe) {
                    sql.append("ka.CSKA003 IN ('YC007', 'YC028', 'YC101')");
                } else {
                    sql.append("ka.CSKA003 = ?");
                    params.add(roomCode);
                }
            } else {
                sql.append("(")
                   .append("(ka.CSKA003 IN ('1112','YC017','YC008','1088','1101','YC028','YC101','YC007') AND ka.CSKA002 LIKE 'WD%') ")
                   .append("OR (ka.CSKA003 = '1126' AND ka.CSKA002 LIKE 'MD%') ")
                   .append("OR (ka.CSKA003 = '1021' AND ka.CSKA002 LIKE 'DD%')")
                   .append(")");
            }

            if (hasStart) { sql.append(" AND TRUNC(ka.CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD')"); params.add(startDate); }
            if (hasEnd)   { sql.append(" AND TRUNC(ka.CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD')"); params.add(endDate); }
            sql.append(" ORDER BY ka.CSKACRTDT DESC");

            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql.toString(), params.toArray());
            return ResponseEntity.ok(ApiResponse.ok(rows, "查询成功，共 " + rows.size() + " 条记录"));
        } catch (Exception e) {
            log.error("所有课室明细查询失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("所有课室明细查询失败: " + e.getMessage()));
        }
    }

    @PostMapping("/push-all-rooms-detail")
    public ResponseEntity<ApiResponse> pushAllRoomsDetail(@RequestBody Map<String, Object> body) {
        try {
            String roomName   = String.valueOf(body.getOrDefault("roomName", "所有课室"));
            String dateRange  = String.valueOf(body.getOrDefault("dateRange", ""));
            int totalCount    = ((Number) body.getOrDefault("totalCount",    0)).intValue();
            int abnormalCount = ((Number) body.getOrDefault("abnormalCount", 0)).intValue();

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> records = (List<Map<String, Object>>) body.getOrDefault("records", List.of());

            StringBuilder content = new StringBuilder();
            content.append("## ").append(roomName).append(" - 试组装明细\n\n");
            content.append("> ").append(dateRange).append("\n\n");
            content.append("共 **").append(totalCount).append("** 条记录，异常 **").append(abnormalCount).append("** 条\n\n");

            if (!records.isEmpty()) {
                content.append("**明细记录：**\n\n");
                int max = Math.min(records.size(), 50);
                for (int i = 0; i < max; i++) {
                    Map<String, Object> r = records.get(i);
                    content.append("- **").append(r.getOrDefault("barcode", "-")).append("**")
                           .append(" | 课室：").append(r.getOrDefault("room", "-"))
                           .append(" | 工序：").append(r.getOrDefault("gongxu", "-"))
                           .append(" | 异常原因：").append(r.getOrDefault("reason", "-"))
                           .append(" | 时间：").append(r.getOrDefault("time", "-"))
                           .append("\n");
                }
                if (records.size() > 50) {
                    content.append("\n*（仅显示前50条，共 ").append(records.size()).append(" 条）*\n");
                }
            } else {
                content.append("暂无明细记录\n");
            }

            DingTalkUtil.batchSend(dingClientId, dingClientSecret, MES_PUSH_USERS,
                roomName + " 试组装明细", content.toString());
            log.info("所有课室明细推送成功，共{}条", totalCount);
            return ResponseEntity.ok(ApiResponse.ok(null,
                roomName + " 明细数据已推送给 " + MES_PUSH_USERS.size() + " 位用户"));
        } catch (Exception e) {
            log.error("所有课室明细推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    @GetMapping("/room-detail")
    public ResponseEntity<ApiResponse> getRoomDetail(
            @RequestParam String roomCode,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            if (roomCode == null || roomCode.isBlank()) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("roomCode 不能为空"));
            }
            boolean hasStart = startDate != null && !startDate.isBlank();
            boolean hasEnd   = endDate   != null && !endDate.isBlank();
            boolean isWuliuKe = "物流课".equals(roomCode);

            String roomCondition = isWuliuKe
                ? "ka.CSKA003 IN ('YC007', 'YC028', 'YC101')"
                : "ka.CSKA003 = ?";

            StringBuilder sql = new StringBuilder(
                "SELECT ka.CSKA003 AS 课室, ka.CSKA001 AS 板件条码, " +
                "kb.CSKB004 AS 工序, kb.CSKB005 AS 异常原因, ka.CSKACRTDT AS 创建时间 " +
                "FROM MESDATA.CSKA_F ka " +
                "LEFT JOIN MESDATA.CSKB_F kb ON ka.CSKADOCNO = kb.CSKBDOCNO " +
                "WHERE " + roomCondition
            );

            List<Object> params = new ArrayList<>();
            if (!isWuliuKe) params.add(roomCode);
            if (hasStart) { sql.append(" AND TRUNC(ka.CSKACRTDT) >= TO_DATE(?, 'YYYY-MM-DD')"); params.add(startDate); }
            if (hasEnd)   { sql.append(" AND TRUNC(ka.CSKACRTDT) <= TO_DATE(?, 'YYYY-MM-DD')"); params.add(endDate); }
            sql.append(" ORDER BY ka.CSKACRTDT DESC");

            List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql.toString(), params.toArray());
            return ResponseEntity.ok(ApiResponse.ok(rows, "查询成功，共 " + rows.size() + " 条记录"));
        } catch (Exception e) {
            log.error("课室详情查询失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(ApiResponse.fail("课室详情查询失败: " + e.getMessage()));
        }
    }
}