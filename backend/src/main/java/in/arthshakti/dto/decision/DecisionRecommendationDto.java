package in.arthshakti.dto.decision;

public class DecisionRecommendationDto {
    private String id;
    private String type;
    private String badge;
    private String badgeColor;
    private String title;
    private String scenario;
    private String recommendation;
    private String alphaBenefit;
    private String riskRating;
    private int confidenceScore;

    public DecisionRecommendationDto() {}

    public DecisionRecommendationDto(String id, String type, String badge, String badgeColor,
                                     String title, String scenario, String recommendation,
                                     String alphaBenefit, String riskRating, int confidenceScore) {
        this.id = id;
        this.type = type;
        this.badge = badge;
        this.badgeColor = badgeColor;
        this.title = title;
        this.scenario = scenario;
        this.recommendation = recommendation;
        this.alphaBenefit = alphaBenefit;
        this.riskRating = riskRating;
        this.confidenceScore = confidenceScore;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getBadgeColor() { return badgeColor; }
    public void setBadgeColor(String badgeColor) { this.badgeColor = badgeColor; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getScenario() { return scenario; }
    public void setScenario(String scenario) { this.scenario = scenario; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public String getAlphaBenefit() { return alphaBenefit; }
    public void setAlphaBenefit(String alphaBenefit) { this.alphaBenefit = alphaBenefit; }

    public String getRiskRating() { return riskRating; }
    public void setRiskRating(String riskRating) { this.riskRating = riskRating; }

    public int getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(int confidenceScore) { this.confidenceScore = confidenceScore; }
}

