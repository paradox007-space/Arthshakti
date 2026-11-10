package in.arthshakti.dto.decision;

import java.math.BigDecimal;
import java.util.Map;

public class DecisionSimulateResultDto {
    private String decisionType;
    private String verdictBadge;
    private String verdictText;
    private BigDecimal statusQuoAmount;
    private BigDecimal optimizedAmount;
    private BigDecimal netAlphaGain;
    private Double emergencyMonthsRunway;
    private String riskLevel;
    private Map<String, Object> breakdownMetrics;

    public DecisionSimulateResultDto() {}

    public DecisionSimulateResultDto(String decisionType, String verdictBadge, String verdictText,
                                     BigDecimal statusQuoAmount, BigDecimal optimizedAmount,
                                     BigDecimal netAlphaGain, Double emergencyMonthsRunway,
                                     String riskLevel, Map<String, Object> breakdownMetrics) {
        this.decisionType = decisionType;
        this.verdictBadge = verdictBadge;
        this.verdictText = verdictText;
        this.statusQuoAmount = statusQuoAmount;
        this.optimizedAmount = optimizedAmount;
        this.netAlphaGain = netAlphaGain;
        this.emergencyMonthsRunway = emergencyMonthsRunway;
        this.riskLevel = riskLevel;
        this.breakdownMetrics = breakdownMetrics;
    }

    public String getDecisionType() { return decisionType; }
    public void setDecisionType(String decisionType) { this.decisionType = decisionType; }

    public String getVerdictBadge() { return verdictBadge; }
    public void setVerdictBadge(String verdictBadge) { this.verdictBadge = verdictBadge; }

    public String getVerdictText() { return verdictText; }
    public void setVerdictText(String verdictText) { this.verdictText = verdictText; }

    public BigDecimal getStatusQuoAmount() { return statusQuoAmount; }
    public void setStatusQuoAmount(BigDecimal statusQuoAmount) { this.statusQuoAmount = statusQuoAmount; }

    public BigDecimal getOptimizedAmount() { return optimizedAmount; }
    public void setOptimizedAmount(BigDecimal optimizedAmount) { this.optimizedAmount = optimizedAmount; }

    public BigDecimal getNetAlphaGain() { return netAlphaGain; }
    public void setNetAlphaGain(BigDecimal netAlphaGain) { this.netAlphaGain = netAlphaGain; }

    public Double getEmergencyMonthsRunway() { return emergencyMonthsRunway; }
    public void setEmergencyMonthsRunway(Double emergencyMonthsRunway) { this.emergencyMonthsRunway = emergencyMonthsRunway; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public Map<String, Object> getBreakdownMetrics() { return breakdownMetrics; }
    public void setBreakdownMetrics(Map<String, Object> breakdownMetrics) { this.breakdownMetrics = breakdownMetrics; }
}

