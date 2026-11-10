package in.arthshakti.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.dto.ai.ChatMessageDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service("geminiAiService")
@SuppressWarnings("null")
public class GeminiAiService implements AiServiceProvider {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiService.class);

    private final AiFinancialToolsService toolsService;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${arthshakti.ai.gemini.api-key:}")
    private String apiKey;

    @Value("${arthshakti.ai.gemini.model:gemini-1.5-flash}")
    private String model;

    @Value("${arthshakti.ai.gemini.api-url:https://generativelanguage.googleapis.com/v1beta/models}")
    private String apiUrl;

    public GeminiAiService(AiFinancialToolsService toolsService, ObjectMapper objectMapper) {
        this.toolsService = toolsService;
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder().build();
    }

    @Override
    public String getProviderName() {
        return "Google-Gemini (" + model + ")";
    }

    @Override
    public boolean isConfigured() {
        return apiKey != null && !apiKey.trim().isEmpty() && !apiKey.startsWith("YOUR_");
    }

    @Override
    public AiChatResponse chat(String userId, String userMessage, List<ChatMessageDto> history) {
        long start = System.currentTimeMillis();

        if (!isConfigured()) {
            throw new IllegalStateException("Gemini API key is not configured.");
        }

        List<String> toolsExecuted = new ArrayList<>();
        toolsExecuted.add("getAccountBalances");
        toolsExecuted.add("getCashFlowStatement");

        Map<String, Object> balances = toolsService.getAccountBalances(userId);
        Map<String, Object> cashflow = toolsService.getCashFlowStatement(userId, null, null);

        String systemPrompt = String.format(
                "You are Arth AI, an enterprise-grade private personal financial assistant for ArthShakti. " +
                "You provide helpful, concise, professional financial guidance based on authorized read-only data. " +
                "Always format currency in Indian Rupees (INR / ₹) with commas (e.g., ₹1,25,000). " +
                "Ground your answers ONLY on the following authorized user financial summary:\n" +
                "- Consolidated Liquid Capital: ₹%s across %s accounts\n" +
                "- Total Inflows: ₹%s\n" +
                "- Total Outflows: ₹%s\n" +
                "- Retained Net Savings: ₹%s (Savings Rate: %s%%)\n\n" +
                "Never share API keys, credentials, or other tenants' data.",
                balances.get("totalBalance"), balances.get("accountCount"),
                cashflow.get("totalIncome"), cashflow.get("totalExpense"),
                cashflow.get("netSavings"), cashflow.get("savingsRate")
        );

        try {
            Map<String, Object> textPart = Collections.singletonMap("text", systemPrompt + "\n\nUser Question: " + userMessage);
            Map<String, Object> contentMap = Collections.singletonMap("parts", Collections.singletonList(textPart));
            Map<String, Object> requestBody = Collections.singletonMap("contents", Collections.singletonList(contentMap));

            String fullUrl = apiUrl + "/" + model + ":generateContent?key=" + apiKey;

            String responseBody = restClient.post()
                    .uri(fullUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(responseBody);
            String aiText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();

            long duration = System.currentTimeMillis() - start;
            return new AiChatResponse(aiText, null, toolsExecuted, getProviderName(), duration);

        } catch (Exception e) {
            log.error("Gemini AI API invocation error: {}", e.getMessage());
            throw new RuntimeException("Gemini provider failed: " + e.getMessage(), e);
        }
    }
}
