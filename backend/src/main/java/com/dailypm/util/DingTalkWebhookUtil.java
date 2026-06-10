package com.dailypm.util;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * 钉钉群自定义机器人 Webhook 推送工具（支持加签安全模式）
 */
public class DingTalkWebhookUtil {

    private DingTalkWebhookUtil() {}

    /**
     * 发送 Markdown 消息到钉钉群
     *
     * @param webhookUrl 机器人 Webhook 地址（含 access_token）
     * @param secret     加签密钥（SEC 开头）
     * @param title      消息标题（在通知栏显示）
     * @param content    消息正文（支持 Markdown 语法，用 \n 换行）
     */
    public static void sendMarkdown(String webhookUrl, String secret, String title, String content) throws Exception {
        long timestamp = System.currentTimeMillis();
        String sign = computeSign(timestamp, secret);
        String url = webhookUrl + "&timestamp=" + timestamp + "&sign=" + URLEncoder.encode(sign, StandardCharsets.UTF_8);

        String body = buildMarkdownJson(title, content);

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json; charset=utf-8")
                .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        String respBody = response.body();
        if (response.statusCode() != 200 || !respBody.contains("\"errcode\":0")) {
            throw new RuntimeException("钉钉Webhook推送失败: " + respBody);
        }
    }

    // HMAC-SHA256 签名，公式：timestamp + "\n" + secret
    private static String computeSign(long timestamp, String secret) throws Exception {
        String stringToSign = timestamp + "\n" + secret;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] signData = mac.doFinal(stringToSign.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(signData);
    }

    private static String buildMarkdownJson(String title, String content) {
        return "{\"msgtype\":\"markdown\",\"markdown\":{\"title\":\"" +
               escapeJson(title) + "\",\"text\":\"" + escapeJson(content) + "\"}}";
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r", "\\r")
                .replace("\n", "\\n")
                .replace("\t", "\\t");
    }
}