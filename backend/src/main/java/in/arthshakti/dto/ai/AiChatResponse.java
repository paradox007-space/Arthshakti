package in.arthshakti.dto.ai;

import java.util.ArrayList;
import java.util.List;

public class AiChatResponse {
    private String reply;
    private DataCardDto dataCard;
    private List<String> toolsExecuted = new ArrayList<>();
    private String provider;
    private long responseTimeMs;

    public AiChatResponse() {}

    public AiChatResponse(String reply, DataCardDto dataCard, List<String> toolsExecuted, String provider, long responseTimeMs) {
        this.reply = reply;
        this.dataCard = dataCard;
        this.toolsExecuted = toolsExecuted != null ? toolsExecuted : new ArrayList<>();
        this.provider = provider;
        this.responseTimeMs = responseTimeMs;
    }

    public String getReply() { return reply; }
    public void setReply(String reply) { this.reply = reply; }

    public DataCardDto getDataCard() { return dataCard; }
    public void setDataCard(DataCardDto dataCard) { this.dataCard = dataCard; }

    public List<String> getToolsExecuted() { return toolsExecuted; }
    public void setToolsExecuted(List<String> toolsExecuted) { this.toolsExecuted = toolsExecuted; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public long getResponseTimeMs() { return responseTimeMs; }
    public void setResponseTimeMs(long responseTimeMs) { this.responseTimeMs = responseTimeMs; }
}
