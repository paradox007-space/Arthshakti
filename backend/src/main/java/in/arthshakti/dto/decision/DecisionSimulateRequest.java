package in.arthshakti.dto.decision;

import java.math.BigDecimal;

public class DecisionSimulateRequest {
    // IDLE_CASH, DEBT_VS_INVEST, SIP_VS_LUMPSUM
    private String decisionType;

    // Parameters for Idle cash
    private BigDecimal idleAmount;
    private String targetAsset; // LIQUID_FUND, MULTI_ASSET, HIGH_YIELD_FD, INDEX_SIP
    private Integer horizonYears;

    // Parameters for Debt vs Invest
    private BigDecimal debtBalance;
    private Double debtInterestRate;
    private Double expectedEquityCagr;
    private BigDecimal monthlySurplusAllocation;
    private Integer debtTenureMonths;

    // Parameters for SIP vs Lump sum
    private BigDecimal lumpSumAmount;
    private Integer investmentYears;
    private Double expectedCagr;

    public DecisionSimulateRequest() {}

    public String getDecisionType() { return decisionType; }
    public void setDecisionType(String decisionType) { this.decisionType = decisionType; }

    public BigDecimal getIdleAmount() { return idleAmount; }
    public void setIdleAmount(BigDecimal idleAmount) { this.idleAmount = idleAmount; }

    public String getTargetAsset() { return targetAsset; }
    public void setTargetAsset(String targetAsset) { this.targetAsset = targetAsset; }

    public Integer getHorizonYears() { return horizonYears; }
    public void setHorizonYears(Integer horizonYears) { this.horizonYears = horizonYears; }

    public BigDecimal getDebtBalance() { return debtBalance; }
    public void setDebtBalance(BigDecimal debtBalance) { this.debtBalance = debtBalance; }

    public Double getDebtInterestRate() { return debtInterestRate; }
    public void setDebtInterestRate(Double debtInterestRate) { this.debtInterestRate = debtInterestRate; }

    public Double getExpectedEquityCagr() { return expectedEquityCagr; }
    public void setExpectedEquityCagr(Double expectedEquityCagr) { this.expectedEquityCagr = expectedEquityCagr; }

    public BigDecimal getMonthlySurplusAllocation() { return monthlySurplusAllocation; }
    public void setMonthlySurplusAllocation(BigDecimal monthlySurplusAllocation) { this.monthlySurplusAllocation = monthlySurplusAllocation; }

    public Integer getDebtTenureMonths() { return debtTenureMonths; }
    public void setDebtTenureMonths(Integer debtTenureMonths) { this.debtTenureMonths = debtTenureMonths; }

    public BigDecimal getLumpSumAmount() { return lumpSumAmount; }
    public void setLumpSumAmount(BigDecimal lumpSumAmount) { this.lumpSumAmount = lumpSumAmount; }

    public Integer getInvestmentYears() { return investmentYears; }
    public void setInvestmentYears(Integer investmentYears) { this.investmentYears = investmentYears; }

    public Double getExpectedCagr() { return expectedCagr; }
    public void setExpectedCagr(Double expectedCagr) { this.expectedCagr = expectedCagr; }
}

