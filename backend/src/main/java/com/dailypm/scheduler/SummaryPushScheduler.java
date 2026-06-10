package com.dailypm.scheduler;

import com.dailypm.service.MesTrialPushService;
import com.dailypm.service.SchedulerLockService;
import com.dailypm.service.SummaryPushService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Component
public class SummaryPushScheduler {

    private static final Logger log = LoggerFactory.getLogger(SummaryPushScheduler.class);
    private static final DateTimeFormatter HOUR_FMT = DateTimeFormatter.ofPattern("yyyyMMddHH");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final SummaryPushService summaryPushService;
    private final MesTrialPushService mesTrialPushService;
    private final SchedulerLockService lock;

    public SummaryPushScheduler(SummaryPushService summaryPushService,
                                 MesTrialPushService mesTrialPushService,
                                 SchedulerLockService lock) {
        this.summaryPushService = summaryPushService;
        this.mesTrialPushService = mesTrialPushService;
        this.lock = lock;
    }

    /**
     * 班组产量查询：每天 10:00~22:00，每两小时推送一次
     * 触发时刻：10、12、14、16、18、20、22 点整
     */
    @Scheduled(cron = "0 0 10,12,14,16,18,20,22 * * ?", zone = "Asia/Shanghai")
    public void pushYzadSummary() {
        String key = "yzad:" + LocalDateTime.now().format(HOUR_FMT);
        if (!lock.tryAcquire(key)) return;
        log.info("定时任务触发：yzad-summary 推送 key={}", key);
        summaryPushService.pushYzadSummary();
    }

    /**
     * 一次交验合格率：每天 17:30 推送当日累计数据
     */
    @Scheduled(cron = "0 30 17 * * ?", zone = "Asia/Shanghai")
    public void pushQualitySummary() {
        String key = "quality:" + LocalDateTime.now().format(DATE_FMT);
        if (!lock.tryAcquire(key)) return;
        log.info("定时任务触发：一次交验合格率推送 key={}", key);
        summaryPushService.pushQualitySummary();
    }

    /**
     * 内部返修重做数据：每天 17:31 推送当日累计数据（错开1分钟防止频控）
     */
    @Scheduled(cron = "0 31 17 * * ?", zone = "Asia/Shanghai")
    public void pushRepairSummary() {
        String key = "repair:" + LocalDateTime.now().format(DATE_FMT);
        if (!lock.tryAcquire(key)) return;
        log.info("定时任务触发：内部返修重做数据推送 key={}", key);
        summaryPushService.pushRepairSummary();
    }

    /**
     * 所有课室明细：每天 08:01 推送前一天明细数据（错开汇总推送1分钟防止频控）
     * 可通过 push.mes.all-rooms-detail.cron 配置项调整时间
     */
    @Scheduled(cron = "${push.mes.all-rooms-detail.cron:0 1 8 * * ?}", zone = "Asia/Shanghai")
    public void pushMesAllRoomsDetail() {
        String key = "mes-all-rooms-detail:" + LocalDateTime.now().format(DATE_FMT);
        if (!lock.tryAcquire(key)) return;
        log.info("定时任务触发：所有课室明细推送 key={}", key);
        mesTrialPushService.pushAllRoomsDetailYesterday();
    }
}