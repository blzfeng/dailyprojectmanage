package com.dailypm.repository;

import com.dailypm.model.KpiRecord;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class KpiRepository {

    private final JdbcTemplate jdbc;

    public KpiRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private final RowMapper<KpiRecord> rowMapper = (rs, rowNum) -> {
        KpiRecord r = new KpiRecord();
        r.setId(rs.getInt("id"));
        r.setIndicatorType(rs.getString("indicator_type"));
        r.setKpiName(rs.getString("kpi_name"));
        r.setCalculationFormula(rs.getString("calculation_formula"));
        r.setWeightMonthly(rs.getBigDecimal("weight_monthly"));
        r.setWeightAnnual(rs.getBigDecimal("weight_annual"));
        r.setAnnualActualValue(rs.getBigDecimal("annual_actual_value"));
        r.setAnnualBaselineValue(rs.getBigDecimal("annual_baseline_value"));
        r.setAnnualAchievementValue(rs.getBigDecimal("annual_achievement_value"));
        r.setAnnualChallengeValue(rs.getBigDecimal("annual_challenge_value"));
        r.setMonthlyBaselineValue(rs.getBigDecimal("monthly_baseline_value"));
        r.setMonthlyAchievementValue(rs.getBigDecimal("monthly_achievement_value"));
        r.setMonthlyChallengeValue(rs.getBigDecimal("monthly_challenge_value"));
        r.setCurrentStatus(rs.getString("current_status"));
        r.setIsCurrentMonthCompleted(rs.getString("is_current_month_completed"));
        r.setDifference(rs.getBigDecimal("difference"));
        r.setAchievementRate(rs.getString("achievement_rate"));
        r.setScore(rs.getBigDecimal("score"));
        return r;
    };

    public List<KpiRecord> findAll() {
        return jdbc.query("SELECT * FROM newarrivestatu ORDER BY id", rowMapper);
    }

    public Optional<KpiRecord> findById(int id) {
        List<KpiRecord> list = jdbc.query("SELECT * FROM newarrivestatu WHERE id = ?", rowMapper, id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public KpiRecord insert(KpiRecord record) {
        String sql = "INSERT INTO newarrivestatu (indicator_type, kpi_name, calculation_formula) VALUES (?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, record.getIndicatorType());
            ps.setString(2, record.getKpiName());
            ps.setString(3, record.getCalculationFormula() != null ? record.getCalculationFormula() : "");
            return ps;
        }, keyHolder);
        int id = keyHolder.getKey().intValue();
        return findById(id).orElse(null);
    }

    public void update(int id, KpiRecord record) {
        StringBuilder sb = new StringBuilder();
        java.util.ArrayList<Object> params = new java.util.ArrayList<>();

        addField(sb, params, "weight_monthly", record.getWeightMonthly());
        addField(sb, params, "weight_annual", record.getWeightAnnual());
        addField(sb, params, "annual_actual_value", record.getAnnualActualValue());
        addField(sb, params, "annual_baseline_value", record.getAnnualBaselineValue());
        addField(sb, params, "annual_achievement_value", record.getAnnualAchievementValue());
        addField(sb, params, "annual_challenge_value", record.getAnnualChallengeValue());
        addField(sb, params, "monthly_baseline_value", record.getMonthlyBaselineValue());
        addField(sb, params, "monthly_achievement_value", record.getMonthlyAchievementValue());
        addField(sb, params, "monthly_challenge_value", record.getMonthlyChallengeValue());
        addFieldStr(sb, params, "current_status", record.getCurrentStatus());
        addFieldStr(sb, params, "is_current_month_completed", record.getIsCurrentMonthCompleted());
        addField(sb, params, "difference", record.getDifference());
        addFieldStr(sb, params, "achievement_rate", record.getAchievementRate());
        addField(sb, params, "score", record.getScore());

        if (params.isEmpty()) return;

        String sets = sb.substring(0, sb.length() - 2);
        params.add(id);
        jdbc.update("UPDATE newarrivestatu SET " + sets + " WHERE id = ?", params.toArray());
    }

    private void addField(StringBuilder sb, java.util.ArrayList<Object> params, String col, Object val) {
        if (val != null) {
            sb.append(col).append(" = ?, ");
            params.add(val);
        }
    }

    private void addFieldStr(StringBuilder sb, java.util.ArrayList<Object> params, String col, String val) {
        if (val != null) {
            sb.append(col).append(" = ?, ");
            params.add(val);
        }
    }

    public boolean delete(int id) {
        return jdbc.update("DELETE FROM newarrivestatu WHERE id = ?", id) > 0;
    }
}
