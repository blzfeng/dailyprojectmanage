package com.dailypm.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class QualityCheckService {

    private final JdbcTemplate oracleJdbcTemplate;

    public QualityCheckService(@Qualifier("oracleJdbcTemplate") JdbcTemplate oracleJdbcTemplate) {
        this.oracleJdbcTemplate = oracleJdbcTemplate;
    }

    // 语句1：查询检查套数
    public long getCheckCount(String ymca013) {
        String sql =
            "SELECT SUM(YMCA025) AS ymcacount " +
            "FROM ( " +
            "    SELECT DISTINCT ymdbent, ymdbsite, ymdb028 " +
            "    FROM MESDATA.ymdb_f " +
            "    WHERE ymdbent = 10 " +
            "        AND ymdbsite = 'SY' " +
            "        AND ymdb006 IN ('DW019','DW067','DW068','DW082','DW085','DW0108','DW301','DW785','DW775') " +
            "        AND ymdb002 >= TRUNC(CURRENT_TIMESTAMP) " +
            "        AND ymdb002 < TRUNC(CURRENT_TIMESTAMP) + INTERVAL '1' DAY " +
            ") ymdb " +
            "LEFT JOIN MESDATA.ymca_f " +
            "    ON ymcaent = ymdbent AND ymcadocno = ymdb028 " +
            "WHERE ymca013 = ?";
        List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, ymca013);
        if (rows.isEmpty() || rows.get(0).get("YMCACOUNT") == null) {
            return 0L;
        }
        return ((Number) rows.get(0).get("YMCACOUNT")).longValue();
    }

    // 语句2：查询不良套数
    public long getDefectCount(String ymca013) {
        String sql =
            "SELECT COUNT(DISTINCT YQBQ002) yqbqtaoshu " +
            "FROM MESDATA.yqbq_f " +
            "LEFT JOIN MESDATA.yqbp_f ON yqbpent = yqbqent AND yqbpdocno = yqbqdocno " +
            "LEFT JOIN MESDATA.yzal_f ON yzalent = yqbqent AND YZAL001 = yqbq008 " +
            "LEFT JOIN MESDATA.ymke_f ON ymkeent = yqbqent AND ymke001 = yqbq019 " +
            "LEFT JOIN MESDATA.ybaw_f awb ON awb.YBAW001 = YMKE003 " +
            "LEFT JOIN MESDATA.YMCA_F ON ymcadocno = yqbq002 " +
            "WHERE YQBP017 IS NOT NULL " +
            "    AND TRUNC(yqbp005) = TRUNC(CURRENT_DATE) " +
            "    AND TRUNC(yqbp005) < TRUNC(CURRENT_DATE) + INTERVAL '1' DAY " +
            "    AND ymca013 = ?";
        List<Map<String, Object>> rows = oracleJdbcTemplate.queryForList(sql, ymca013);
        if (rows.isEmpty() || rows.get(0).get("YQBQTAOSHU") == null) {
            return 0L;
        }
        return ((Number) rows.get(0).get("YQBQTAOSHU")).longValue();
    }

    // 语句3：查询前三不良因素
    public List<Map<String, Object>> getTopDefectFactors(String ymca013) {
        String sql =
            "SELECT * FROM ( " +
            "    SELECT ymca013, yzgb003, yqbqtotal " +
            "    FROM ( " +
            "        SELECT ymca013, yqbq007, SUM(yqbq006) AS yqbqtotal " +
            "        FROM MESDATA.yqbq_f " +
            "        LEFT JOIN MESDATA.yqbp_f ON yqbqent = yqbpent AND yqbqdocno = yqbpdocno " +
            "        LEFT JOIN MESDATA.YMCA_F ON ymcadocno = yqbq002 " +
            "        LEFT JOIN MESDATA.ymke_f ON ymkeent = yqbqent AND ymke001 = yqbq019 " +
            "        LEFT JOIN MESDATA.ybaw_f awb ON awb.YBAW001 = YMKE003 " +
            "        WHERE YQBP017 IS NOT NULL " +
            "        AND TRUNC(yqbp005) = TRUNC(CURRENT_DATE) " +
            "        AND TRUNC(yqbp005) < TRUNC(CURRENT_DATE) + INTERVAL '1' DAY " +
            "            AND ymca013 = ? " +
            "        GROUP BY yqbq007, ymca013 " +
            "    ) t " +
            "    LEFT JOIN MESDATA.YZGB_F ON t.yqbq007 = YZGB002 AND YZGB001 = 'C071' " +
            "    ORDER BY yqbqtotal DESC " +
            ") WHERE ROWNUM <= 3";
        return oracleJdbcTemplate.queryForList(sql, ymca013);
    }

    // 汇总方法：合并三条语句结果
    public Map<String, Object> getQualitySummary(String ymca013) {
        long ymcacount = getCheckCount(ymca013);
        long yqbqtaoshu = getDefectCount(ymca013);
        List<Map<String, Object>> defectFactors = getTopDefectFactors(ymca013);

        String passRate;
        if (ymcacount == 0) {
            passRate = "0.00%";
        } else {
            BigDecimal rate = BigDecimal.valueOf(ymcacount - yqbqtaoshu)
                    .divide(BigDecimal.valueOf(ymcacount), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(2, RoundingMode.HALF_UP);
            passRate = rate.toPlainString() + "%";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("ymca013", ymca013);
        result.put("ymcacount", ymcacount);
        result.put("yqbqtaoshu", yqbqtaoshu);
        result.put("passRate", passRate);
        result.put("yzgb003", defectFactors);
        return result;
    }

    // 语句4：按工序/不良类型汇总（传入课室编号 + 起始时间，查询该时间起2小时内数据）
    public List<Map<String, Object>> getYzadSummary(String ymca013, String ymdb002) {
        String sql =
            "SELECT yzad003, YZGB003, SUM(Total) Total, SUM(YMCA025) YMCA025, ymke003 " +
            "FROM ( " +
            "    SELECT yzad003, YZGB003, SUM(ymdb032) Total, YMCA025, ymke003 " +
            "    FROM mesdata.ymdb_f " +
            "    LEFT JOIN mesdata.ymca_f ON ymcaent = ymdbent AND ymcadocno = ymdb028 " +
            "    LEFT JOIN mesdata.yzad_f ON ymdbent = yzadent AND yzad001 = ymdb003 " +
            "    LEFT JOIN mesdata.ymke_f ON ymdb006 = ymke001 AND ymkeent = ymdbent AND ymkesite = ymdbsite " +
            "    LEFT JOIN mesdata.yzgb_f ON ymcaent = yzgbent AND YMCA057 = yzgb002 AND yzgb001 = 'C072' " +
            "    WHERE YMDBENT = 10 " +
            "        AND YMDBSITE = 'SY' " +
            "        AND ymdb001 = '3' " +
            "        AND ymdbstus = 'Y' " +
            "        AND YMDB002 >= TO_DATE(?, 'YYYY-MM-DD HH24:MI:SS') " +
            "        AND YMDB002 < TO_DATE(?, 'YYYY-MM-DD HH24:MI:SS') + INTERVAL '2' HOUR " +
            "        AND YMCA013 = ? " +
            "        AND ymke003 IN ('W001','W007') " +
            "    GROUP BY yzad003, YZGB003, YMCA025, YMDB028, ymke003 " +
            ") " +
            "GROUP BY yzad003, YZGB003, ymke003";
        return oracleJdbcTemplate.queryForList(sql, ymdb002, ymdb002, ymca013);
    }
}
