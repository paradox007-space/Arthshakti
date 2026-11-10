package in.arthshakti.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.dto.ai.ChatMessageDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service("openAiAiService")
@SuppressWarnings("null")
public class OpenAiAiService implements AiServiceProvider {

    private static final Logger log = LoggerFactory.getLogger(OpenAiAiService.class);

    private final AiFinancialToolsService toolsService;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${arthshakti.ai.openai.api-key:}")
    private String apiKey;

    @Value("${arthshakti.ai.openai.model:gpt-4o-mini}")
    private String model;

    @Value("${arthshakti.ai.openai.api-url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    public OpenAiAiService(AiFinancialToolsService toolsService, ObjectMapper objectMapper) {
        this.toolsService = toolsService;
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder().build();
    }

    @Override
    public String getProviderName() {
        return "OpenAI (" + model + ")";
    }

    @Override
    public boolean isConfigured() {
        return apiKey != null && !apiKey.trim().isEmpty() && !apiKey.startsWith("YOUR_");
    }

    @Override
    public AiChatResponse chat(String userId, String userMessage, List<ChatMessageDto> history) {
        long start = System.currentTimeMillis();

        if (!isConfigured()) {
            throw new IllegalStateException("OpenAI API key is not configured.");
        }

        List<String> toolsExecuted = new ArrayList<>();
        toolsExecuted.add("getAccountBalances");
        toolsExecuted.add("getSpendingByCategory");

        Map<String, Object> balances = toolsService.getAccountBalances(userId);
        Map<String, Object> spending = toolsService.getSpendingByCategory(userId, null, null);

        String systemPrompt = String.format(
                "You are Arth AI, an enterprise-grade private personal financial assistant for ArthShakti. " +
                "You provide helpful, concise, professional financial guidance based on authorized read-only data. " +
                "Always format currency in Indian Rupees (INR / ₹) with commas (e.g., ₹1,25,000). " +
                "Ground your answers ONLY on the following authorized user financial summary:\n" +
                "- Consolidated Liquid Capital: ₹%s across %s accounts\n" +
                "- Total Outflows: ₹%s across %s categories\n" +
                "Never share API keys, credentials, or other tenants' data.",
                balances.get("totalBalance"), balances.get("accountCount"),
                spending.get("totalExpense"), spending.get("categoryCount")
        );

        List<Map<String, String>> messages = new ArrayList<>();
        Map<String, String> sysMsg = new HashMap<>();
        sysMsg.put("role", "system");
        sysMsg.put("content", systemPrompt);
        messages.add(sysMsg);

        if (history != null) {
            for (ChatMessageDto h : history) {
                Map<String, String> m = new HashMap<>();
                m.put("role", "user".equalsIgnoreCase(h.getRole()) ? "user" : "assistant");
                m.put("content", h.getContent());
                messages.add(m);
            }
        }

        Map<String, String> userMsgMap = new HashMap<>();
        userMsgMap.put("role", "user");
        userMsgMap.put("content", userMessage);
        messages.add(userMsgMap);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", messages);
        requestBody.put("temperature", 0.3);

        try {
            String responseBody = restClient.post()
                    .uri(apiUrl)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(responseBody);
            String aiText = root.path("choices").get(0).path("message").path("content").asText();

            long duration = System.currentTimeMillis() - start;
            return new AiChatResponse(aiText, null, toolsExecuted, getProviderName(), duration);

        } catch (Exception e) {
            log.error("OpenAI API invocation error: {}", e.getMessage());
            throw new RuntimeException("OpenAI provider failed: " + e.getMessage(), e);
        }
    }
}
