package in.arthshakti.service.decision;

import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.dto.decision.DecisionRecommendationDto;
import in.arthshakti.dto.decision.DecisionSimulateRequest;
import in.arthshakti.dto.decision.DecisionSimulateResultDto;
import in.arthshakti.repository.FinancialAccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DecisionService {

    private final FinancialAccountRepository accountRepository;

    public DecisionService(FinancialAccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    public List<DecisionRecommendationDto> getRecommendations(String userId) {
        List<FinancialAccount> accounts = accountRepository.findByUserIdOrderByCreatedAtDesc(userId);

        // Find primary salary or savings account
        FinancialAccount salaryAccount = accounts.stream()
                .filter(a -> "SALARY".equalsIgnoreCase(a.getAccountType()) || "SAVINGS".equalsIgnoreCase(a.getAccountType()))
                .findFirst().orElse(null);

        BigDecimal idleCandidate = salaryAccount != null && salaryAccount.getBalance().compareTo(new BigDecimal("75000")) > 0
                ? salaryAccount.getBalance().subtract(new BigDecimal("75000"))
                : new BigDecimal("140000");

        List<DecisionRecommendationDto> list = new ArrayList<>();

        // 1. Idle Cash Optimization
        list.add(new DecisionRecommendationDto(
                "rec_1",
                "IDLE_CASH",
                "Surplus Alpha (+₹5,880/yr)",
                "#10b981",
                "Idle Cash Reallocation Opportunity",
                String.format("₹%s idle cash in %s earning 3.0%% interest.",
                        idleCandidate.setScale(0, RoundingMode.HALF_UP),
                        salaryAccount != null ? salaryAccount.getName() : "Salary Account"),
                "Retain ₹75,000 for liquid emergency runway (~1.1 months). Reallocate surplus into a Liquid Debt Mutual Fund (7.2%) or High-Yield FD (7.1%).",
                "+₹5,880/year risk-free extra income without locking funds.",
                "Very Low",
                94
        ));

        // 2. Prepay Debt vs Invest
        list.add(new DecisionRecommendationDto(
                "rec_2",
                "DEBT_VS_INVEST",
                "Hybrid Strategy Recommended",
                "var(--brand-red)",
                "Prepay 8.8% Loan vs. Nifty 50 Equity SIP",
                "Loan borrowing cost is 8.8% vs historical 12.5% expected equity compounding.",
                "Adopt a 60/40 Split: Prepay ₹12,000/mo to shave ~14 months off debt tenure, while investing ₹8,000/mo in Nifty 50 index to capture market compounding.",
                "Saves ₹65,000+ guaranteed interest + builds ₹1.28L equity corpus.",
                "Balanced",
                91
        ));

        // 3. SIP vs Lump Sum
        list.add(new DecisionRecommendationDto(
                "rec_3",
                "SIP_VS_LUMPSUM",
                "Drawdown Defense",
                "#E85D2F",
                "Deploying ₹1,00,000: STP vs. Single Lump Sum",
                "Deploying lump sum capital at current Nifty 50 valuations.",
                "Do NOT deploy 100% upfront. Park in an Overnight/Liquid fund and trigger a 12-Month Systematic Transfer Plan (STP) of ₹8,333/month.",
                "Smooths market drawdown volatility while earning 6.8% on parked cash.",
                "Low",
                88
        ));

        return list;
    }

    public DecisionSimulateResultDto simulate(DecisionSimulateRequest req, String userId) {
        String type = req.getDecisionType() != null ? req.getDecisionType().toUpperCase() : "IDLE_CASH";
        Map<String, Object> metrics = new LinkedHashMap<>();

        if ("DEBT_VS_INVEST".equals(type)) {
            double rate = req.getDebtInterestRate() != null ? req.getDebtInterestRate() : 8.8;
            double equityCagr = req.getExpectedEquityCagr() != null ? req.getExpectedEquityCagr() : 12.5;
            BigDecimal monthly = req.getMonthlySurplusAllocation() != null ? req.getMonthlySurplusAllocation() : new BigDecimal("20000");
            int tenure = req.getDebtTenureMonths() != null ? req.getDebtTenureMonths() : 36;

            // Interest saved on 100% prepay
            BigDecimal interestSaved = monthly.multiply(BigDecimal.valueOf(tenure))
                    .multiply(BigDecimal.valueOf(rate / 100.0))
                    .multiply(BigDecimal.valueOf(0.52))
                    .setScale(0, RoundingMode.HALF_UP);

            // Equity wealth on 100% invest
            double r = (equityCagr / 100.0) / 12.0;
            double fv = monthly.doubleValue() * ((Math.pow(1 + r, tenure) - 1) / r) * (1 + r);
            BigDecimal investedCorpus = BigDecimal.valueOf(Math.round(fv));

            // Hybrid 60/40
            BigDecimal hybridValue = interestSaved.multiply(BigDecimal.valueOf(0.6))
                    .add(investedCorpus.subtract(monthly.multiply(BigDecimal.valueOf(tenure))).multiply(BigDecimal.valueOf(0.4)))
                    .setScale(0, RoundingMode.HALF_UP);

            String verdict = rate >= 10.0
                    ? "🚨 High Loan Rate (≥10%): 100% Prepay Recommended (Guaranteed double-digit alpha)."
                    : (rate <= 7.5
                        ? "📈 Low Loan Rate (≤7.5%): Equity Investment Priority (Spread heavily favors SIP)."
                        : "⚖️ Balanced 60/40 Hybrid Recommended: Eliminates debt faster while capturing compounding.");

            metrics.put("interestSavedPrepay", interestSaved);
            metrics.put("investedCorpus", investedCorpus);
            metrics.put("hybridCombinedValue", hybridValue);

            return new DecisionSimulateResultDto(
                    "DEBT_VS_INVEST",
                    rate >= 10 ? "PREPAY_FIRST" : (rate <= 7.5 ? "INVEST_FIRST" : "HYBRID_60_40"),
                    verdict,
                    interestSaved,
                    investedCorpus,
                    hybridValue,
                    3.5,
                    "Balanced",
                    metrics
            );

        } else if ("SIP_VS_LUMPSUM".equals(type)) {
            BigDecimal capital = req.getLumpSumAmount() != null ? req.getLumpSumAmount() : new BigDecimal("100000");
            int years = req.getInvestmentYears() != null ? req.getInvestmentYears() : 5;
            double cagr = req.getExpectedCagr() != null ? req.getExpectedCagr() : 12.0;

            double lumpFv = capital.doubleValue() * Math.pow(1 + cagr / 100.0, years);
            double stpFv = (capital.doubleValue() * 0.96) * Math.pow(1 + cagr / 100.0, years) + (capital.doubleValue() * 0.04 * 0.065);

            metrics.put("lumpSumProjected", Math.round(lumpFv));
            metrics.put("stpProjected", Math.round(stpFv));
            metrics.put("volatilityReductionPct", 64.0);

            return new DecisionSimulateResultDto(
                    "SIP_VS_LUMPSUM",
                    "STP_RECOMMENDED",
                    "🛡️ 12-Month STP Recommended: Smooths entry valuation while earning 6.5% on liquid uninvested balance.",
                    BigDecimal.valueOf(Math.round(lumpFv)),
                    BigDecimal.valueOf(Math.round(stpFv)),
                    BigDecimal.valueOf(Math.round(stpFv - lumpFv)),
                    4.0,
                    "Low Risk",
                    metrics
            );

        } else {
            // IDLE_CASH
            BigDecimal idle = req.getIdleAmount() != null ? req.getIdleAmount() : new BigDecimal("140000");
            int horizon = req.getHorizonYears() != null ? req.getHorizonYears() : 1;
            String target = req.getTargetAsset() != null ? req.getTargetAsset() : "LIQUID_FUND";

            double yieldRate = 7.2;
            if ("HIGH_YIELD_FD".equalsIgnoreCase(target)) yieldRate = 7.1;
            else if ("MULTI_ASSET".equalsIgnoreCase(target)) yieldRate = 10.5;
            else if ("INDEX_SIP".equalsIgnoreCase(target)) yieldRate = 12.5;

            BigDecimal currentYield = idle.multiply(BigDecimal.valueOf(0.03 * horizon)).setScale(0, RoundingMode.HALF_UP);
            BigDecimal newYield = idle.multiply(BigDecimal.valueOf((yieldRate / 100.0) * horizon)).setScale(0, RoundingMode.HALF_UP);
            BigDecimal netAlpha = newYield.subtract(currentYield);

            metrics.put("targetAsset", target);
            metrics.put("targetYieldRate", yieldRate);
            metrics.put("annualExtraCash", netAlpha.divide(BigDecimal.valueOf(horizon), 0, RoundingMode.HALF_UP));

            return new DecisionSimulateResultDto(
                    "IDLE_CASH",
                    "OPTIMAL_MOVE",
                    String.format("Safe to execute: Reallocating ₹%s to %s generates +₹%s extra cash while preserving full liquidity.",
                            idle, target, netAlpha),
                    currentYield,
                    newYield,
                    netAlpha,
                    2.8,
                    "Very Low",
                    metrics
            );
        }
    }
}

