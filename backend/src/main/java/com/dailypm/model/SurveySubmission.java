package com.dailypm.model;

import java.time.LocalDateTime;

public class SurveySubmission {
    private Integer id;
    private Integer questionnaireId;
    private String employeeNo;
    private String employeeName;
    private LocalDateTime submitTime;
    private String answers; // JSON: [{questionId, questionText, answer}]

    public SurveySubmission() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getQuestionnaireId() { return questionnaireId; }
    public void setQuestionnaireId(Integer questionnaireId) { this.questionnaireId = questionnaireId; }

    public String getEmployeeNo() { return employeeNo; }
    public void setEmployeeNo(String employeeNo) { this.employeeNo = employeeNo; }

    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }

    public LocalDateTime getSubmitTime() { return submitTime; }
    public void setSubmitTime(LocalDateTime submitTime) { this.submitTime = submitTime; }

    public String getAnswers() { return answers; }
    public void setAnswers(String answers) { this.answers = answers; }
}
