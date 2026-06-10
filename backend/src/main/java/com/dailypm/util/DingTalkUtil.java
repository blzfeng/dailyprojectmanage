package com.dailypm.util;

import com.aliyun.dingtalkrobot_1_0.models.BatchSendOTOHeaders;
import com.aliyun.dingtalkrobot_1_0.models.BatchSendOTORequest;
import com.aliyun.tea.TeaException;
import com.aliyun.teaopenapi.models.Config;
import com.aliyun.teautil.models.RuntimeOptions;

import java.util.List;

/**
 * 钉钉批量消息发送工具类
 * 使用新版 SDK BatchSendOTO 接口，支持一次发送给多个用户
 * 参考：xxl_job SendDingDingMsg2Util
 */
public class DingTalkUtil {

    private DingTalkUtil() {}

    /**
     * 批量发送钉钉一对一 Markdown 消息给多个用户
     *
     * @param clientId     钉钉机器人 clientId（robotCode）
     * @param clientSecret 钉钉机器人 clientSecret
     * @param userIds      目标用户 ID 列表（钉钉工号）
     * @param title        消息标题
     * @param content      消息正文（支持 Markdown）
     * @throws Exception 发送失败时抛出
     */
    public static void batchSend(String clientId, String clientSecret,
                                  List<String> userIds, String title, String content) throws Exception {
        String accessToken = getAccessToken(clientId, clientSecret);
        String msgParam = buildMarkdownMsgParam(title, content);
        sendBatchOTO(clientId, accessToken, userIds, msgParam);
    }

    /**
     * 获取钉钉 accessToken（OAuth2 方式）
     */
    public static String getAccessToken(String clientId, String clientSecret) throws Exception {
        com.aliyun.dingtalkoauth2_1_0.Client client = createOAuthClient();
        com.aliyun.dingtalkoauth2_1_0.models.GetAccessTokenRequest request =
                new com.aliyun.dingtalkoauth2_1_0.models.GetAccessTokenRequest()
                        .setAppKey(clientId)
                        .setAppSecret(clientSecret);
        try {
            return client.getAccessToken(request).body.getAccessToken();
        } catch (TeaException err) {
            throw new RuntimeException("获取钉钉 accessToken 失败: " + err.message, err);
        }
    }

    /**
     * 构建 Markdown 消息参数 JSON
     * BatchSendOTO + sampleMarkdown msgKey 格式：{"title":"xxx","text":"yyy"}
     */
    private static String buildMarkdownMsgParam(String title, String content) {
        String safeTitle = title.replace("\"", "\\\"").replace("\n", "\\n");
        String safeContent = content.replace("\"", "\\\"").replace("\n", "\\n");
        return "{\"title\":\"" + safeTitle + "\",\"text\":\"" + safeContent + "\"}";
    }

    /**
     * 调用 BatchSendOTO 接口批量发送
     */
    private static void sendBatchOTO(String robotCode, String accessToken,
                                      List<String> userIds, String msgParam) throws Exception {
        com.aliyun.dingtalkrobot_1_0.Client client = createRobotClient();
        BatchSendOTOHeaders headers = new BatchSendOTOHeaders();
        headers.xAcsDingtalkAccessToken = accessToken;
        BatchSendOTORequest request = new BatchSendOTORequest()
                .setRobotCode(robotCode)
                .setUserIds(userIds)
                .setMsgKey("sampleMarkdown")
                .setMsgParam(msgParam);
        try {
            client.batchSendOTOWithOptions(request, headers, new RuntimeOptions());
        } catch (TeaException err) {
            if (!com.aliyun.teautil.Common.empty(err.code) && !com.aliyun.teautil.Common.empty(err.message)) {
                throw new RuntimeException("钉钉发送失败 [" + err.code + "]: " + err.message, err);
            }
            throw err;
        }
    }

    private static com.aliyun.dingtalkrobot_1_0.Client createRobotClient() throws Exception {
        Config config = new Config();
        config.protocol = "https";
        config.regionId = "central";
        return new com.aliyun.dingtalkrobot_1_0.Client(config);
    }

    private static com.aliyun.dingtalkoauth2_1_0.Client createOAuthClient() throws Exception {
        com.aliyun.teaopenapi.models.Config config = new com.aliyun.teaopenapi.models.Config();
        config.protocol = "https";
        config.regionId = "central";
        return new com.aliyun.dingtalkoauth2_1_0.Client(config);
    }
}
