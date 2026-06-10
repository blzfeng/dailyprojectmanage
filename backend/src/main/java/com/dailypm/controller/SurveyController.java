package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.SurveyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/survey")
public class SurveyController {

    private final SurveyService service;

    public SurveyController(SurveyService service) {
        this.service = service;
    }

    // ===== Questionnaire =====

    @GetMapping("/questionnaires")
    public ResponseEntity<ApiResponse> listQuestionnaires() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getAllQuestionnaires()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/questionnaires/{id}")
    public ResponseEntity<ApiResponse> getQuestionnaire(@PathVariable int id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getQuestionnaireWithDetail(id)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/questionnaires")
    public ResponseEntity<ApiResponse> createQuestionnaire(@RequestBody Map<String, Object> body) {
        try {
            String name = (String) body.get("name");
            String desc = (String) body.get("description");
            return ResponseEntity.ok(ApiResponse.ok(service.createQuestionnaire(name, desc)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PutMapping("/questionnaires/{id}")
    public ResponseEntity<ApiResponse> updateQuestionnaire(@PathVariable int id,
                                                            @RequestBody Map<String, Object> body) {
        try {
            String name = (String) body.get("name");
            String desc = (String) body.get("description");
            return ResponseEntity.ok(ApiResponse.ok(service.updateQuestionnaire(id, name, desc)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @DeleteMapping("/questionnaires/{id}")
    public ResponseEntity<ApiResponse> deleteQuestionnaire(@PathVariable int id) {
        try {
            service.deleteQuestionnaire(id);
            return ResponseEntity.ok(ApiResponse.ok(null, "删除成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/questionnaires/{id}/copy")
    public ResponseEntity<ApiResponse> copyQuestionnaire(@PathVariable int id,
                                                          @RequestBody(required = false) Map<String, Object> body) {
        try {
            String newName = body != null ? (String) body.get("name") : null;
            return ResponseEntity.ok(ApiResponse.ok(service.copyQuestionnaire(id, newName)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    // ===== Question =====

    @PostMapping("/questionnaires/{qnId}/questions")
    public ResponseEntity<ApiResponse> addQuestion(@PathVariable int qnId,
                                                    @RequestBody Map<String, Object> body) {
        try {
            String text = (String) body.get("questionText");
            String type = body.getOrDefault("questionType", "single").toString();
            int required = body.containsKey("isRequired") ? Integer.parseInt(body.get("isRequired").toString()) : 1;
            return ResponseEntity.ok(ApiResponse.ok(service.addQuestion(qnId, text, type, required)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<ApiResponse> updateQuestion(@PathVariable int id,
                                                       @RequestBody Map<String, Object> body) {
        try {
            String text = (String) body.get("questionText");
            String type = body.getOrDefault("questionType", "single").toString();
            int required = body.containsKey("isRequired") ? Integer.parseInt(body.get("isRequired").toString()) : 1;
            return ResponseEntity.ok(ApiResponse.ok(service.updateQuestion(id, text, type, required)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<ApiResponse> deleteQuestion(@PathVariable int id) {
        try {
            service.deleteQuestion(id);
            return ResponseEntity.ok(ApiResponse.ok(null, "删除成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    // ===== Option =====

    @PostMapping("/questions/{qId}/options")
    public ResponseEntity<ApiResponse> addOption(@PathVariable int qId,
                                                  @RequestBody Map<String, Object> body) {
        try {
            String text = (String) body.get("optionText");
            int score = body.containsKey("optionScore") ? Integer.parseInt(body.get("optionScore").toString()) : 0;
            int order = body.containsKey("orderNum") ? Integer.parseInt(body.get("orderNum").toString()) : 0;
            return ResponseEntity.ok(ApiResponse.ok(service.addOption(qId, text, score, order)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PutMapping("/options/{id}")
    public ResponseEntity<ApiResponse> updateOption(@PathVariable int id,
                                                     @RequestBody Map<String, Object> body) {
        try {
            String text = (String) body.get("optionText");
            int score = body.containsKey("optionScore") ? Integer.parseInt(body.get("optionScore").toString()) : 0;
            int order = body.containsKey("orderNum") ? Integer.parseInt(body.get("orderNum").toString()) : 0;
            service.updateOption(id, text, score, order);
            return ResponseEntity.ok(ApiResponse.ok(null, "更新成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @DeleteMapping("/options/{id}")
    public ResponseEntity<ApiResponse> deleteOption(@PathVariable int id) {
        try {
            service.deleteOption(id);
            return ResponseEntity.ok(ApiResponse.ok(null, "删除成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    // ===== Submission =====

    @PostMapping("/submit")
    public ResponseEntity<ApiResponse> submit(@RequestBody Map<String, Object> body) {
        try {
            int questionnaireId = Integer.parseInt(body.get("questionnaireId").toString());
            String employeeNo = (String) body.get("employeeNo");
            Object answersObj = body.get("answers");
            String answersJson = answersObj != null ? answersObj.toString() : "[]";
            return ResponseEntity.ok(ApiResponse.ok(service.submitAnswers(questionnaireId, employeeNo, answersJson)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/questionnaires/{id}/submissions")
    public ResponseEntity<ApiResponse> getSubmissions(@PathVariable int id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getSubmissions(id)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @GetMapping("/questionnaires/{id}/section-stats")
    public ResponseEntity<ApiResponse> getSectionStats(@PathVariable int id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getSectionStats(id)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/questionnaires/{id}/notify-dingtalk")
    public ResponseEntity<ApiResponse> notifyDingTalk(@PathVariable int id) {
        try {
            service.notifyDingTalk(id);
            return ResponseEntity.ok(ApiResponse.ok(null, "钉钉通知已发送"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    @GetMapping("/questionnaires/{id}/notify-users")
    public ResponseEntity<ApiResponse> getNotifyUsers(@PathVariable int id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getNotifyUsers(id)));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/questionnaires/{id}/notify-users")
    public ResponseEntity<ApiResponse> saveNotifyUsers(@PathVariable int id,
                                                        @RequestBody Map<String, Object> body) {
        try {
            @SuppressWarnings("unchecked")
            java.util.List<String> userIds = (java.util.List<String>) body.get("userIds");
            service.saveNotifyUsers(id, userIds);
            return ResponseEntity.ok(ApiResponse.ok(null, "推送人员已保存，共 " + (userIds != null ? userIds.size() : 0) + " 人"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    @PostMapping("/questionnaires/{id}/notify-custom")
    public ResponseEntity<ApiResponse> notifyCustom(@PathVariable int id,
                                                     @RequestBody Map<String, Object> body) {
        try {
            @SuppressWarnings("unchecked")
            java.util.List<String> userIds = (java.util.List<String>) body.get("userIds");
            service.notifyDingTalkCustom(id, userIds);
            return ResponseEntity.ok(ApiResponse.ok(null, "钉钉通知已发送，共 " + (userIds != null ? userIds.size() : 0) + " 人"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }
}
