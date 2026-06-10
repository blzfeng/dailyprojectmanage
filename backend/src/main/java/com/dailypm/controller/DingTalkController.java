package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.dto.DingTalkSendRequest;
import com.dailypm.service.MesTrialPushService;
import com.dailypm.service.SummaryPushService;
import com.dailypm.util.DingTalkUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 钉钉消息发送接口
 * 支持批量发送 Markdown 消息给多个用户（BatchSendOTO）
 * 以及手动触发群推送（调试用）
 */
@RestController
@RequestMapping("/api/dingtalk")
@CrossOrigin
public class DingTalkController {

    private static final Logger log = LoggerFactory.getLogger(DingTalkController.class);

    @Value("${dingtalk.robot.client-id}")
    private String clientId;

    @Value("${dingtalk.robot.client-secret}")
    private String clientSecret;

    private final SummaryPushService summaryPushService;
    private final MesTrialPushService mesTrialPushService;

    public DingTalkController(SummaryPushService summaryPushService,
                               MesTrialPushService mesTrialPushService) {
        this.summaryPushService = summaryPushService;
        this.mesTrialPushService = mesTrialPushService;
    }

    /**
     * 批量发送钉钉消息给多个用户
     * POST /api/dingtalk/send
     * Body: { "userIds": ["202603020026", "xxx"], "title": "通知", "content": "内容" }
     */
    @PostMapping("/send")
    public ResponseEntity<ApiResponse> sendBatch(@RequestBody DingTalkSendRequest req) {
        List<String> userIds = req.getUserIds();
        if (userIds == null || userIds.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("userIds 不能为空"));
        }
        String title = req.getTitle() != null ? req.getTitle() : "系统通知";
        String content = req.getContent();
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("content 不能为空"));
        }
        try {
            log.info("钉钉批量发送，目标用户: {}, 标题: {}", userIds, title);
            DingTalkUtil.batchSend(clientId, clientSecret, userIds, title, content);
            log.info("钉钉批量发送成功，用户数: {}", userIds.size());
            return ResponseEntity.ok(ApiResponse.ok(null, "发送成功，已发送给 " + userIds.size() + " 位用户"));
        } catch (Exception e) {
            log.error("钉钉发送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("发送失败: " + e.getMessage()));
        }
    }

    /**
     * 快速测试接口 - 发送给单个用户
     * GET /api/dingtalk/test?userId=202603020026&msg=这是一个测试账号
     */
    @GetMapping("/test")
    public ResponseEntity<ApiResponse> testSend(
            @RequestParam String userId,
            @RequestParam(defaultValue = "测试消息") String msg) {
        try {
            log.info("钉钉测试发送，目标用户: {}", userId);
            DingTalkUtil.batchSend(clientId, clientSecret, List.of(userId), "测试通知", msg);
            return ResponseEntity.ok(ApiResponse.ok(null, "发送成功"));
        } catch (Exception e) {
            log.error("钉钉测试发送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("发送失败: " + e.getMessage()));
        }
    }

    // -------- 以下为手动触发定时推送的测试接口（调试用） --------

    /**
     * 手动触发工序巡检汇总推送
     * GET /api/dingtalk/push/yzad
     * GET /api/dingtalk/push/yzad?ymca013=1112
     * GET /api/dingtalk/push/yzad?ymca013=1112&ymdb002=2025-06-02 08:00:00
     *
     * @param ymca013  课室编号，不传则用配置默认值（push.ymca013）
     * @param ymdb002  起始时间（yyyy-MM-dd HH:mm:ss），不传则取当前时间前两小时
     */
    @GetMapping("/push/yzad")
    public ResponseEntity<ApiResponse> triggerYzad(
            @RequestParam(required = false) String ymca013,
            @RequestParam(required = false) String ymdb002) {
        try {
            summaryPushService.pushYzadSummary(ymca013, ymdb002);
            return ResponseEntity.ok(ApiResponse.ok(null, "班组产量查询推送已触发"));
        } catch (Exception e) {
            log.error("手动触发 yzad-summary 失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    /**
     * 手动触发今日质量汇总推送
     * GET /api/dingtalk/push/quality
     * GET /api/dingtalk/push/quality?ymca013=1112
     *
     * @param ymca013  课室编号，不传则用配置默认值（push.ymca013）
     */
    @GetMapping("/push/quality")
    public ResponseEntity<ApiResponse> triggerQuality(
            @RequestParam(required = false) String ymca013) {
        try {
            summaryPushService.pushQualitySummary(ymca013);
            return ResponseEntity.ok(ApiResponse.ok(null, "一次交验合格率推送已触发"));
        } catch (Exception e) {
            log.error("手动触发 quality-summary 失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    /**
     * 手动触发今日返修汇总推送
     * GET /api/dingtalk/push/repair
     * GET /api/dingtalk/push/repair?deptCode=1112
     *
     * @param deptCode  部门编码，不传则用配置默认值（push.dept-code）
     */
    @GetMapping("/push/repair")
    public ResponseEntity<ApiResponse> triggerRepair(
            @RequestParam(required = false) String deptCode) {
        try {
            summaryPushService.pushRepairSummary(deptCode);
            return ResponseEntity.ok(ApiResponse.ok(null, "内部返修重做数据推送已触发"));
        } catch (Exception e) {
            log.error("手动触发 repair-summary 失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }

    /**
     * 手动触发 MES试组装今日数据推送（浏览器直接访问即可测试）
     * GET /api/dingtalk/push/mes
     */
    @GetMapping("/push/mes")
    public ResponseEntity<ApiResponse> triggerMes() {
        try {
            mesTrialPushService.pushToday();
            return ResponseEntity.ok(ApiResponse.ok(null, "MES试组装推送已触发"));
        } catch (Exception e) {
            log.error("手动触发 MES试组装推送失败: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.fail("推送失败: " + e.getMessage()));
        }
    }
}