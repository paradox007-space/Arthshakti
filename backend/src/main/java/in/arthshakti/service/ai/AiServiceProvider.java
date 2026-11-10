package in.arthshakti.service.ai;

import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.dto.ai.ChatMessageDto;

import java.util.List;

public interface AiServiceProvider {
    AiChatResponse chat(String userId, String userMessage, List<ChatMessageDto> history);
    String getProviderName();
    boolean isConfigured();
}
