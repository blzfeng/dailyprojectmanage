package com.dailypm.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DeptRepairService {

    private final JdbcTemplate oracleJdbcTemplate;

    public DeptRepairService(@Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
    }

    // 语句1：查询部门返修信息
    public List<Map<String, Object>> queryRepairInfo(String deptCode) {
        String sql =
            "SELECT DISTINCT " +
            "    ZCB.YZAL002 AS ZCB002, " +
            "    YQBQ002, " +
            "    YQBQ004, " +
            "    YBAI014, " +
            "    CASE " +
            "        WHEN YQBPUD001 = 'A' THEN '生产首检发现异常' " +
            "        WHEN YQBPUD001 = 'B' THEN '生产自检发现异常' " +
            "        WHEN YQBPUD001 = 'C' THEN '生产首检未发现异常' " +
            "        WHEN YQBPUD001 = 'D' THEN '生产自检未发现异常' " +
            "        WHEN YQBPUD001 = 'E' THEN '互检发现异常' " +
            "        ELSE '' " +
            "    END AS YQBPUD001DESC, " +
            "    ZCA.YZAL001 " +
            "FROM MESDATA.YQBQ_F " +
            "    LEFT JOIN MESDATA.YQBP_F " +
            "        ON YQBQENT = YQBPENT AND YQBQSITE = YQBPSITE AND YQBPDOCNO = YQBQDOCNO " +
            "    LEFT JOIN MESDATA.YMCP_F " +
            "        ON YQBQENT = YMCPENT AND YQBQSITE = YMCPSITE " +
            "        AND YQBQ002 = YMCP001 AND YQBQ003 = YMCP002 AND YQBQ004 = YMCP003 " +
            "    LEFT JOIN MESDATA.YMCA_F " +
            "        ON YMCAENT = YQBQENT AND YMCASITE = YQBQSITE AND YMCADOCNO = YQBQ002 " +
            "    LEFT JOIN MESDATA.YBAI_F " +
            "        ON YQBQENT = YBAIENT AND YQBQSITE = YBAISITE AND YQBQ004 = YBAI003 " +
            "    LEFT JOIN MESDEMO.CYTBM_F cyt ON cyt.Ymatcode = YBAI014 " +
            "    LEFT JOIN MESDATA.YMDB_F " +
            "        ON YMDBENT = YQBQENT AND YMDBSITE = YQBQSITE AND YMDB028 = YQBQ002 " +
            "        AND YQBQ001 = YMDB030 AND YMDB029 = YQBQ003 AND YQBQ005 = YMDB031 " +
            "    LEFT JOIN MESDATA.CMKD_F " +
            "        ON YMDBENT = CMKDENT AND CMKDUD001 = YMDB008 " +
            "        AND CMKDUD004 <= YMDB002 AND CMKDUD005 >= YMDB002 AND CMKDUD001 = YQBQ009 " +
            "    LEFT JOIN MESDATA.YZAL_F ZCA ON YQBQ008 = ZCA.YZAL001 " +
            "    LEFT JOIN MESDATA.YZAL_F ZCB ON YMCA013 = ZCB.YZAL001 " +
            "    LEFT JOIN MESDATA.YZAD_F ZRR ON CMKDUD002 = ZRR.YZAD001 " +
            "    LEFT JOIN MESDATA.YZAD_F ZRR1 ON YQBQ010 = ZRR1.YZAD001 " +
            "    LEFT JOIN MESDATA.YZAD_F JYY ON YQBP007 = JYY.YZAD001 " +
            "    LEFT JOIN MESDATA.YZGB_F BL " +
            "        ON BL.yzgbent = yqbqent AND yqbq007 = BL.yzgb002 AND BL.yzgb001 = 'C071' " +
            "    LEFT JOIN MESDATA.YZGB_F YH " +
            "        ON YH.yzgbent = yqbqent AND YMCP018 = YH.yzgb002 AND YH.yzgb001 = 'C063' " +
            "    LEFT JOIN MESDATA.YMKE_F ON ymke001 = yqbq019 " +
            "    LEFT JOIN MESDATA.YBAW_F ON ybawent = yqbqent AND ybaw001 = ymke003 " +
            "    LEFT JOIN MESDATA.YBCA_F ON YBCA001 = YMCP006 " +
            "    LEFT JOIN MESDATA.YBEB_F ON YBEB001 = YQBQ009 " +
            "WHERE 1 = 1 " +
            "    AND YQBQ007 <> '4100' " +
            "    AND YQBP016 IN ('D', 'E') " +
            "    AND YQBQ008 = ? " +
            "    AND yqbp005 >= TRUNC(SYSDATE) " +
            "    AND yqbp005 < TRUNC(SYSDATE) + 1 " +
            "ORDER BY ZCA.YZAL001 DESC";
        return oracleJdbcTemplate.queryForList(sql, deptCode);
    }

    // 语句2：查询工序报工人信息（LISTAGG加逗号分隔符以便Java解析）
    public List<Map<String, Object>> queryWorkerInfo(String deptCode) {
        String sql =
            "WITH tb1 AS ( " +
            "SELECT ZCB.YZAL002 ZCB002, ZCA.YZAL002, YMCA088, YQBQ002, YQBP005, YQBQ001, YQBQ004, " +
            "    YQBQUD001, YBAI014, YBAI016, " +
            "    CASE WHEN cyt.Ymatcode IS NULL THEN '外购' ELSE '自制' END AS cytzz, " +
            "    YMCP015, YMCP020, (YMCP011*0.001*YMCP012*0.001)*YQBQ006 平方数, " +
            "    YMCP011, YMCP012, YMCP014, YMCP006, YBCA002, YH.yzgb003 yhlx, YQBQ006, " +
            "    JYY.YZAD003 JYYAD003, YQBP003, YQBP002, BL.YZGB003, YBAW002, YMKE002, YQBQ009, YBEB002, " +
            "    CASE " +
            "        WHEN YQBPUD001 = 'A' THEN '生产首检发现异常' " +
            "        WHEN YQBPUD001 = 'B' THEN '生产自检发现异常' " +
            "        WHEN YQBPUD001 = 'C' THEN '生产首检未发现异常' " +
            "        WHEN YQBPUD001 = 'D' THEN '生产自检未发现异常' " +
            "        WHEN YQBPUD001 = 'E' THEN '互检发现异常' " +
            "        ELSE '' " +
            "    END AS YQBPUD001DESC, " +
            "    CASE " +
            "        WHEN ZCA.YZAL002 = '排料课' THEN YMCA089 " +
            "        WHEN CMKDUD001 IS NOT NULL THEN LISTAGG(ZRR.YZAD003 || '(' || CMKDUD003 || ')', ',') " +
            "            WITHIN GROUP (ORDER BY CMKDUD003 DESC) " +
            "        ELSE ZRR1.YZAD003 " +
            "    END YZAD003, " +
            "    YQBP016, YQBQ018, YMDBDOCDT, " +
            "    CASE " +
            "        WHEN YQBP018 = 'A' THEN '成品检返修' " +
            "        WHEN YQBP018 = 'B' THEN '齐套返修' " +
            "        WHEN YQBP018 = 'C' THEN '过程返修' " +
            "        WHEN YQBP018 = 'D' THEN '二次复检' " +
            "        WHEN YQBP018 = 'E' THEN '开料过程返修' " +
            "        WHEN YQBP018 = 'F' THEN '封边过程返修' " +
            "        WHEN YQBP018 = 'G' THEN '排钻过程返修' " +
            "        WHEN YQBP018 = 'H' THEN '分拣过程返修' " +
            "        ELSE '' " +
            "    END AS YQBP018 " +
            "FROM MESDATA.YQBQ_F " +
            "    LEFT JOIN MESDATA.YQBP_F ON YQBQENT = YQBPENT AND YQBQSITE = YQBPSITE AND YQBPDOCNO = YQBQDOCNO " +
            "    LEFT JOIN MESDATA.YMCP_F ON YQBQENT = YMCPENT AND YQBQSITE = YMCPSITE " +
            "        AND YQBQ002 = YMCP001 AND YQBQ003 = YMCP002 AND YQBQ004 = YMCP003 " +
            "    LEFT JOIN MESDATA.YMCA_F ON YMCAENT = YQBQENT AND YMCASITE = YQBQSITE AND YMCADOCNO = YQBQ002 " +
            "    LEFT JOIN MESDATA.YBAI_F ON YQBQENT = YBAIENT AND YQBQSITE = YBAISITE AND YQBQ004 = YBAI003 " +
            "    LEFT JOIN MESDEMO.CYTBM_F cyt ON cyt.Ymatcode = YBAI014 " +
            "    LEFT JOIN MESDATA.YMDB_F ON YMDBENT = YQBQENT AND YMDBSITE = YQBQSITE " +
            "        AND YMDB028 = YQBQ002 AND YQBQ001 = YMDB030 AND YMDB029 = YQBQ003 AND YQBQ005 = YMDB031 " +
            "    LEFT JOIN MESDATA.CMKD_F ON YMDBENT = CMKDENT AND CMKDUD001 = YMDB008 " +
            "        AND CMKDUD004 <= YMDB002 AND CMKDUD005 >= YMDB002 AND CMKDUD001 = YQBQ009 " +
            "    LEFT JOIN MESDATA.YZAL_F ZCA ON YQBQ008 = ZCA.YZAL001 " +
            "    LEFT JOIN MESDATA.YZAL_F ZCB ON YMCA013 = ZCB.YZAL001 " +
            "    LEFT JOIN MESDATA.YZAD_F ZRR ON CMKDUD002 = ZRR.YZAD001 " +
            "    LEFT JOIN MESDATA.YZAD_F ZRR1 ON YQBQ010 = ZRR1.YZAD001 " +
            "    LEFT JOIN MESDATA.YZAD_F JYY ON YQBP007 = JYY.YZAD001 " +
            "    LEFT JOIN MESDATA.YZGB_F BL ON BL.yzgbent = yqbqent AND yqbq007 = BL.yzgb002 AND BL.yzgb001 = 'C071' " +
            "    LEFT JOIN MESDATA.YZGB_F YH ON YH.yzgbent = yqbqent AND YMCP018 = YH.yzgb002 AND YH.yzgb001 = 'C063' " +
            "    LEFT JOIN MESDATA.YMKE_F ON ymke001 = yqbq019 " +
            "    LEFT JOIN MESDATA.YBAW_F ON ybawent = yqbqent AND ybaw001 = ymke003 " +
            "    LEFT JOIN MESDATA.YBCA_F ON YBCA001 = YMCP006 " +
            "    LEFT JOIN MESDATA.YBEB_F ON YBEB001 = YQBQ009 " +
            "WHERE 1 = 1 " +
            "    AND YQBQ007 <> '4100' " +
            "    AND YQBP016 IN ('D', 'E') " +
            "    AND YQBQ008 = ? " +
            "    AND yqbp005 >= TRUNC(SYSDATE) + 8/24 " +
            "    AND yqbp005 < TRUNC(SYSDATE) + 1 " +
            "GROUP BY ZCB.YZAL002, YQBQ001, YQBQ004, cyt.Ymatcode, YQBQ002, YQBQ006, YQBQ009, YBEB002, " +
            "    YQBQ017, yqbq018, YQBQ019, YQBP001, YQBP003, YQBP005, YQBP004, YQBP007, " +
            "    YMCP006, YMCP015, YMCP010, YMCP018, YMCP020, YMCP011, YMCP012, YMCP014, YMCA120, ymca088, " +
            "    YQBP016, YQBQ018, ZCA.YZAL002, YBAW002, YQBQ007, BL.yzgb003, ymke002, JYY.YZAD003, " +
            "    YH.yzgb003, YBCA002, yqbp002, yqbp016, YQBQUD001, YBAI014, YBAI016, CMKDUD001, ZRR1.YZAD003, " +
            "    ZCA.YZAL001, YMCA089, YMDBDOCDT, YQBPUD001, YQBP018 " +
            "ORDER BY ZCA.YZAL001 DESC, yqbp005, ymca088 " +
            ") " +
            "SELECT YMDB028, YMDB030, YBAW002, " +
            "    LISTAGG(name, ',') WITHIN GROUP (ORDER BY YBAW002 DESC) AS NAMES, " +
            "    CASE " +
            "        WHEN YBAW002 = '开料' THEN 0 " +
            "        WHEN YBAW002 = '封边' THEN 1 " +
            "        WHEN YBAW002 = '钻孔' THEN 2 " +
            "        WHEN YBAW002 = '分拣' THEN 3 " +
            "        WHEN YBAW002 = '品检' THEN 4 " +
            "        WHEN YBAW002 = '包装' THEN 5 " +
            "        ELSE NULL " +
            "    END AS SORTINDEX " +
            "FROM ( " +
            "    SELECT db.YMDB028, db.YMDB030, aw.YBAW002, zca.YZCA005 AS name " +
            "    FROM MESDATA.YMDB_F db " +
            "    LEFT JOIN MESDATA.YMKE_F ke ON ke.YMKEENT = db.YMDBENT AND ke.YMKESITE = db.YMDBSITE AND ke.YMKE001 = db.YMDB006 " +
            "    LEFT JOIN MESDATA.YBAW_F aw ON ke.YMKEENT = aw.YBAWENT AND ke.YMKESITE = aw.YBAWSITE AND ke.YMKE003 = aw.YBAW001 " +
            "    LEFT JOIN MESDATA.YZCA_F zca ON zca.YZCAENT = db.YMDBENT AND zca.YZCASITE = db.YMDBSITE AND zca.YZCA001 = db.YMDB003 " +
            "    WHERE db.YMDBENT = 10 AND db.YMDBSITE = 'SY' " +
            "        AND ke.YMKE003 NOT IN ('W067') " +
            "        AND db.YMDB028 IN (SELECT YQBQ002 FROM tb1) " +
            "        AND (db.YMDB010 IN (SELECT YQBQ001 FROM tb1) " +
            "            OR db.YMDB030 IN (SELECT YQBQ001 FROM tb1) " +
            "            OR db.YMDB010 IN (SELECT YQBQ004 FROM tb1) " +
            "            OR db.YMDB030 IN (SELECT YQBQ004 FROM tb1)) " +
            "    GROUP BY db.YMDB028, db.YMDB030, aw.YBAW002, db.YMDB003, zca.YZCA005 " +
            ") tb2 " +
            "GROUP BY YMDB028, YMDB030, YBAW002 " +
            "ORDER BY SORTINDEX";
        return oracleJdbcTemplate.queryForList(sql, deptCode);
    }

    // 诊断方法：分步检查 tb1 条数 和 外层 tb2 条数，帮助定位 workerInfo 返回空的原因
    public Map<String, Object> diagnoseWorkerInfo(String deptCode) {
        // 步骤1：单独统计 tb1 CTE（从08:00起）
        String tb1CountSql =
            "SELECT COUNT(*) CNT FROM (" +
            "SELECT YQBQ002, YQBQ001, YQBQ004 FROM MESDATA.YQBQ_F " +
            "    LEFT JOIN MESDATA.YQBP_F ON YQBQENT = YQBPENT AND YQBQSITE = YQBPSITE AND YQBPDOCNO = YQBQDOCNO " +
            "    LEFT JOIN MESDATA.YMCA_F ON YMCAENT = YQBQENT AND YMCASITE = YQBQSITE AND YMCADOCNO = YQBQ002 " +
            "WHERE 1 = 1 " +
            "    AND YQBQ007 <> '4100' " +
            "    AND YQBP016 IN ('D', 'E') " +
            "    AND YQBQ008 = ? " +
            "    AND yqbp005 >= TRUNC(SYSDATE) + 8/24 " +
            "    AND yqbp005 < TRUNC(SYSDATE) + 1" +
            ")";

        // 步骤2：放宽时间到当天0点（与 repair-info 一致）
        String tb1RelaxedCountSql =
            "SELECT COUNT(*) CNT FROM (" +
            "SELECT YQBQ002, YQBQ001, YQBQ004 FROM MESDATA.YQBQ_F " +
            "    LEFT JOIN MESDATA.YQBP_F ON YQBQENT = YQBPENT AND YQBQSITE = YQBPSITE AND YQBPDOCNO = YQBQDOCNO " +
            "    LEFT JOIN MESDATA.YMCA_F ON YMCAENT = YQBQENT AND YMCASITE = YQBQSITE AND YMCADOCNO = YQBQ002 " +
            "WHERE 1 = 1 " +
            "    AND YQBQ007 <> '4100' " +
            "    AND YQBP016 IN ('D', 'E') " +
            "    AND YQBQ008 = ? " +
            "    AND yqbp005 >= TRUNC(SYSDATE) " +
            "    AND yqbp005 < TRUNC(SYSDATE) + 1" +
            ")";

        // 步骤3：检查外层YMDB_F是否有匹配tb1工单的报工记录（从0点起）
        String ymdbMatchSql =
            "SELECT COUNT(*) CNT FROM MESDATA.YMDB_F db " +
            "LEFT JOIN MESDATA.YMKE_F ke ON ke.YMKEENT = db.YMDBENT AND ke.YMKESITE = db.YMDBSITE AND ke.YMKE001 = db.YMDB006 " +
            "LEFT JOIN MESDATA.YBAW_F aw ON ke.YMKEENT = aw.YBAWENT AND ke.YMKESITE = aw.YBAWSITE AND ke.YMKE003 = aw.YBAW001 " +
            "LEFT JOIN MESDATA.YZCA_F zca ON zca.YZCAENT = db.YMDBENT AND zca.YZCASITE = db.YMDBSITE AND zca.YZCA001 = db.YMDB003 " +
            "WHERE db.YMDBENT = 10 AND db.YMDBSITE = 'SY' " +
            "    AND (ke.YMKE003 NOT IN ('W067') OR ke.YMKE003 IS NULL) " +
            "    AND db.YMDB028 IN (" +
            "        SELECT YQBQ002 FROM MESDATA.YQBQ_F " +
            "        LEFT JOIN MESDATA.YQBP_F ON YQBQENT = YQBPENT AND YQBQSITE = YQBPSITE AND YQBPDOCNO = YQBQDOCNO " +
            "        LEFT JOIN MESDATA.YMCA_F ON YMCAENT = YQBQENT AND YMCASITE = YQBQSITE AND YMCADOCNO = YQBQ002 " +
            "        WHERE YQBQ007 <> '4100' AND YQBP016 IN ('D', 'E') AND YQBQ008 = ? " +
            "        AND yqbp005 >= TRUNC(SYSDATE) AND yqbp005 < TRUNC(SYSDATE) + 1" +
            "    )";

        long tb1Count = 0, tb1RelaxedCount = 0, ymdbMatchCount = 0;
        String tb1Error = null, relaxedError = null, ymdbError = null;

        try {
            List<Map<String, Object>> r = oracleJdbcTemplate.queryForList(tb1CountSql, deptCode);
            tb1Count = ((Number) r.get(0).get("CNT")).longValue();
        } catch (Exception e) { tb1Error = e.getMessage(); }

        try {
            List<Map<String, Object>> r = oracleJdbcTemplate.queryForList(tb1RelaxedCountSql, deptCode);
            tb1RelaxedCount = ((Number) r.get(0).get("CNT")).longValue();
        } catch (Exception e) { relaxedError = e.getMessage(); }

        try {
            List<Map<String, Object>> r = oracleJdbcTemplate.queryForList(ymdbMatchSql, deptCode);
            ymdbMatchCount = ((Number) r.get(0).get("CNT")).longValue();
        } catch (Exception e) { ymdbError = e.getMessage(); }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("deptCode", deptCode);
        result.put("tb1Count_from08", tb1Count);
        result.put("tb1Count_from0", tb1RelaxedCount);
        result.put("ymdbMatchCount_withMESDATA", ymdbMatchCount);
        if (tb1Error != null) result.put("tb1Error", tb1Error);
        if (relaxedError != null) result.put("relaxedError", relaxedError);
        if (ymdbError != null) result.put("ymdbError", ymdbError);
        result.put("diagnosis",
            tb1RelaxedCount > 0 && tb1Count == 0 ? "时间过滤问题：yqbp005 在08:00之前，CTE无数据" :
            tb1Count > 0 && ymdbMatchCount == 0 ? "YMDB_F无匹配报工记录，或ke.YMKE003为NULL被过滤" :
            tb1Count == 0 && tb1RelaxedCount == 0 ? "deptCode无对应数据或日期不匹配" : "数据存在，请检查worker-info完整SQL");
        return result;
    }

    // 总方法：汇总统计
    public Map<String, Object> getRepairSummary(String deptCode) {
        List<Map<String, Object>> repairRows = queryRepairInfo(deptCode);
        List<Map<String, Object>> workerRows = queryWorkerInfo(deptCode);

        // 统计语句1总条数
        long totalCount = repairRows.size();

        // 统计YQBPUD001DESC为空的条数（Oracle中 '' 等同于 NULL）
        long emptyDescCount = repairRows.stream()
            .filter(row -> {
                Object val = row.get("YQBPUD001DESC");
                return val == null || val.toString().trim().isEmpty();
            })
            .count();

        // 自互检拦截率：(总条数 - 空描述条数) / 总条数 * 100%
        String interceptionRate;
        if (totalCount == 0) {
            interceptionRate = "0.00%";
        } else {
            BigDecimal rate = BigDecimal.valueOf(totalCount - emptyDescCount)
                .divide(BigDecimal.valueOf(totalCount), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
            interceptionRate = rate.toPlainString() + "%";
        }

        // 统计语句2中 YBAW002 为开料/封边/钻孔时，NAMES 排名前2的人员
        Map<String, Map<String, Integer>> nameCountByProcess = new LinkedHashMap<>();
        nameCountByProcess.put("开料", new HashMap<>());
        nameCountByProcess.put("封边", new HashMap<>());
        nameCountByProcess.put("钻孔", new HashMap<>());

        for (Map<String, Object> row : workerRows) {
            Object processObj = row.get("YBAW002");
            Object namesObj = row.get("NAMES");
            if (processObj == null || namesObj == null) continue;
            String process = processObj.toString().trim();
            if (!nameCountByProcess.containsKey(process)) continue;
            String names = namesObj.toString();
            if (names.isEmpty()) continue;
            Map<String, Integer> counts = nameCountByProcess.get(process);
            for (String name : names.split(",")) {
                name = name.trim();
                if (!name.isEmpty()) {
                    counts.merge(name, 1, Integer::sum);
                }
            }
        }

        Map<String, List<String>> topWorkers = new LinkedHashMap<>();
        for (String process : new String[]{"开料", "封边", "钻孔"}) {
            Map<String, Integer> counts = nameCountByProcess.getOrDefault(process, Collections.emptyMap());
            List<String> top2 = counts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(2)
                .map(e -> e.getKey() + "(" + e.getValue() + "次)")
                .collect(Collectors.toList());
            topWorkers.put(process, top2);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("deptCode", deptCode);
        result.put("totalCount", totalCount);
        result.put("emptyDescCount", emptyDescCount);
        result.put("interceptionRate", interceptionRate);
        result.put("topWorkers", topWorkers);
        return result;
    }
}