package com.dailypm.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * 定时任务分布式幂等锁
 * 利用数据库主键唯一约束保证同一时间槽只有一个实例执行
 */
@Service
public class SchedulerLockService {

    private static final Logger log = LoggerFactory.getLogger(SchedulerLockService.class);

    private final JdbcTemplate jdbc;

    public SchedulerLockService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostConstruct
    public void init() {
        jdbc.execute(
            "CREATE TABLE IF NOT EXISTS scheduler_lock (" +
            "  task_key    VARCHAR(200) NOT NULL PRIMARY KEY," +
            "  executed_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        );
    }

    /**
     * 尝试获取执行权。
     * 利用主键唯一约束：INSERT 成功表示本实例首先到达，返回 true；
     * 其他实例插入重复键抛异常，返回 false（跳过本次执行）。
     *
     * @param taskKey 全局唯一的任务键，例如 "yzad:2026060310"
     * @return true = 本实例可以执行；false = 已由其他实例执行，跳过
     */
    public boolean tryAcquire(String taskKey) {
        try {
            jdbc.update(
                "INSERT INTO scheduler_lock (task_key, executed_at) VALUES (?, NOW())",
                taskKey
            );
            log.debug("SchedulerLock 获取成功: {}", taskKey);
            return true;
        } catch (Exception e) {
            log.info("SchedulerLock 已被其他实例持有，跳过: {}", taskKey);
            return false;
        }
    }
}