package in.arthshakti.service.ai;

import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.dto.ai.ChatMessageDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiServiceOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(AiServiceOrchestrator.class);

    private final RuleBasedFallbackAiService fallbackService;
    private final GeminiAiService geminiService;
    private final OpenAiAiService openAiService;

    @Value("${arthshakti.ai.provider:fallback}")
    private String configuredProvider;

    public AiServiceOrchestrator(RuleBasedFallbackAiService fallbackService,
                                GeminiAiService geminiService,
                                OpenAiAiService openAiService) {
        this.fallbackService = fallbackService;
        this.geminiService = geminiService;
        this.openAiService = openAiService;
    }

    public AiChatResponse processChat(String userId, String userMessage, List<ChatMessageDto> history) {
        String provider = (configuredProvider != null) ? configuredProvider.trim().toLowerCase() : "fallback";

        if ("gemini".equals(provider)) {
            if (geminiService.isConfigured()) {
                try {
                    return geminiService.chat(userId, userMessage, history);
                } catch (Exception e) {
                    log.warn("Gemini service error: {}. Seamlessly falling back to rule-based engine.", e.getMessage());
                }
            } else {
                log.info("Gemini provider configured but API key is absent. Using fallback engine.");
            }
        } else if ("openai".equals(provider)) {
            if (openAiService.isConfigured()) {
                try {
                    return openAiService.chat(userId, userMessage, history);
                } catch (Exception e) {
                    log.warn("OpenAI service error: {}. Seamlessly falling back to rule-based engine.", e.getMessage());
                }
            } else {
                log.info("OpenAI provider configured but API key is absent. Using fallback engine.");
            }
        }

        // Always succeed with secure high-intelligence fallback engine
        return fallbackService.chat(userId, userMessage, history);
    }

    public Map<String, Object> getProviderStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("configuredProvider", configuredProvider);
        status.put("geminiConfigured", geminiService.isConfigured());
        status.put("openAiConfigured", openAiService.isConfigured());
        status.put("fallbackActive", !"gemini".equalsIgnoreCase(configuredProvider) && !"openai".equalsIgnoreCase(configuredProvider));
        return status;
    }
}
