package com.dailypm.dto;

import java.util.List;

public class DingTalkSendRequest {

    /** 目标用户工号列表（钉钉 userId），批量发送给多人 */
    private List<String> userIds;

    /** 消息标题 */
    private String title;

    /** 消息正文内容（支持 Markdown） */
    private String content;

    public List<String> getUserIds() { return userIds; }
    public void setUserIds(List<String> userIds) { this.userIds = userIds; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
