package com.dailypm.model;

import java.math.BigDecimal;

public class KpiRecord {
    private Integer id;
    private String indicatorType;
    private String kpiName;
    private String calculationFormula;
    private BigDecimal weightMonthly;
    private BigDecimal weightAnnual;
    private BigDecimal annualActualValue;
    private BigDecimal annualBaselineValue;
    private BigDecimal annualAchievementValue;
    private BigDecimal annualChallengeValue;
    private BigDecimal monthlyBaselineValue;
    private BigDecimal monthlyAchievementValue;
    private BigDecimal monthlyChallengeValue;
    private String currentStatus;
    private String isCurrentMonthCompleted;
    private BigDecimal difference;
    private String achievementRate;
    private BigDecimal score;

    public KpiRecord() {}

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getIndicatorType() { return indicatorType; }
    public void setIndicatorType(String indicatorType) { this.indicatorType = indicatorType; }

    public String getKpiName() { return kpiName; }
    public void setKpiName(String kpiName) { this.kpiName = kpiName; }

    public String getCalculationFormula() { return calculationFormula; }
    public void setCalculationFormula(String calculationFormula) { this.calculationFormula = calculationFormula; }

    public BigDecimal getWeightMonthly() { return weightMonthly; }
    public void setWeightMonthly(BigDecimal weightMonthly) { this.weightMonthly = weightMonthly; }

    public BigDecimal getWeightAnnual() { return weightAnnual; }
    public void setWeightAnnual(BigDecimal weightAnnual) { this.weightAnnual = weightAnnual; }

    public BigDecimal getAnnualActualValue() { return annualActualValue; }
    public void setAnnualActualValue(BigDecimal annualActualValue) { this.annualActualValue = annualActualValue; }

    public BigDecimal getAnnualBaselineValue() { return annualBaselineValue; }
    public void setAnnualBaselineValue(BigDecimal annualBaselineValue) { this.annualBaselineValue = annualBaselineValue; }

    public BigDecimal getAnnualAchievementValue() { return annualAchievementValue; }
    public void setAnnualAchievementValue(BigDecimal annualAchievementValue) { this.annualAchievementValue = annualAchievementValue; }

    public BigDecimal getAnnualChallengeValue() { return annualChallengeValue; }
    public void setAnnualChallengeValue(BigDecimal annualChallengeValue) { this.annualChallengeValue = annualChallengeValue; }

    public BigDecimal getMonthlyBaselineValue() { return monthlyBaselineValue; }
    public void setMonthlyBaselineValue(BigDecimal monthlyBaselineValue) { this.monthlyBaselineValue = monthlyBaselineValue; }

    public BigDecimal getMonthlyAchievementValue() { return monthlyAchievementValue; }
    public void setMonthlyAchievementValue(BigDecimal monthlyAchievementValue) { this.monthlyAchievementValue = monthlyAchievementValue; }

    public BigDecimal getMonthlyChallengeValue() { return monthlyChallengeValue; }
    public void setMonthlyChallengeValue(BigDecimal monthlyChallengeValue) { this.monthlyChallengeValue = monthlyChallengeValue; }

    public String getCurrentStatus() { return currentStatus; }
    public void setCurrentStatus(String currentStatus) { this.currentStatus = currentStatus; }

    public String getIsCurrentMonthCompleted() { return isCurrentMonthCompleted; }
    public void setIsCurrentMonthCompleted(String isCurrentMonthCompleted) { this.isCurrentMonthCompleted = isCurrentMonthCompleted; }

    public BigDecimal getDifference() { return difference; }
    public void setDifference(BigDecimal difference) { this.difference = difference; }

    public String getAchievementRate() { return achievementRate; }
    public void setAchievementRate(String achievementRate) { this.achievementRate = achievementRate; }

    public BigDecimal getScore() { return score; }
    public void setScore(BigDecimal score) { this.score = score; }
}
