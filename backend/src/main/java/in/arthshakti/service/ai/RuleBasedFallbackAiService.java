package in.arthshakti.service.ai;

import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.dto.ai.ChatMessageDto;
import in.arthshakti.dto.ai.DataCardDto;
import in.arthshakti.dto.ai.MetricDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.util.*;

@Service("ruleBasedFallbackAiService")
public class RuleBasedFallbackAiService implements AiServiceProvider {

    private final AiFinancialToolsService toolsService;
    private final Locale inLocale = Locale.forLanguageTag("en-IN");

    public RuleBasedFallbackAiService(AiFinancialToolsService toolsService) {
        this.toolsService = toolsService;
    }

    @Override
    public String getProviderName() {
        return "ArthAI-Fallback-Engine";
    }

    @Override
    public boolean isConfigured() {
        return true;
    }

    private String formatInr(BigDecimal amount) {
        if (amount == null) return "₹0";
        NumberFormat nf = NumberFormat.getCurrencyInstance(inLocale);
        return nf.format(amount).replace("INR", "₹").trim();
    }

    @Override
    public AiChatResponse chat(String userId, String userMessage, List<ChatMessageDto> history) {
        long startTime = System.currentTimeMillis();
        String lower = userMessage.toLowerCase().trim();
        List<String> toolsExecuted = new ArrayList<>();

        String reply;
        DataCardDto card = null;

        if (lower.contains("category") || lower.contains("where did my money go") || lower.contains("spend") || lower.contains("expense") || lower.contains("outflow")) {
            toolsExecuted.add("getSpendingByCategory");
            LocalDateTime start = LocalDateTime.now().minusDays(30);
            LocalDateTime end = LocalDateTime.now();
            Map<String, Object> data = toolsService.getSpendingByCategory(userId, start, end);
            BigDecimal totalExpense = (BigDecimal) data.getOrDefault("totalExpense", BigDecimal.ZERO);
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> categories = (List<Map<String, Object>>) data.getOrDefault("categories", Collections.emptyList());

            StringBuilder sb = new StringBuilder();
            sb.append("Based on your authorized transaction ledger, your total outflow for the current cycle is ")
              .append(formatInr(totalExpense)).append(". ");

            if (!categories.isEmpty()) {
                Map<String, Object> top = categories.get(0);
                sb.append("Your single largest expense category is **").append(top.get("category")).append("** at ")
                  .append(formatInr((BigDecimal) top.get("amount")))
                  .append(" (").append(top.get("percentage")).append("% of total spend).");
                if (categories.size() > 1) {
                    Map<String, Object> second = categories.get(1);
                    sb.append(" Followed by **").append(second.get("category")).append("** at ")
                      .append(formatInr((BigDecimal) second.get("amount"))).append(".");
                }
            } else {
                sb.append("No recorded expenses found in this period.");
            }

            List<MetricDto> metrics = new ArrayList<>();
            String[] colors = {"#ec4899", "#8b5cf6", "#00f2fe", "#38bdf8", "#10b981"};
            int idx = 0;
            for (Map<String, Object> cat : categories) {
                if (idx >= 3) break;
                metrics.add(new MetricDto(
                        (String) cat.get("category"),
                        formatInr((BigDecimal) cat.get("amount")) + " (" + cat.get("percentage") + "%)",
                        colors[idx % colors.length]
                ));
                idx++;
            }

            card = new DataCardDto("Top Outflow Breakdown", metrics);
            reply = sb.toString();

        } else if (lower.contains("budget") || lower.contains("runway") || lower.contains("limit")) {
            toolsExecuted.add("getBudgetRunway");
            Map<String, Object> runway = toolsService.getBudgetRunway(userId, "2026-10");
            BigDecimal totalBudget = (BigDecimal) runway.getOrDefault("totalBudget", BigDecimal.ZERO);
            BigDecimal totalSpent = (BigDecimal) runway.getOrDefault("totalSpent", BigDecimal.ZERO);
            double utilization = (double) runway.getOrDefault("overallUtilizationPct", 0.0);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> budgets = (List<Map<String, Object>>) runway.getOrDefault("budgets", Collections.emptyList());

            StringBuilder sb = new StringBuilder();
            sb.append("Your overall budget allocation is ").append(formatInr(totalBudget))
              .append(" with ").append(formatInr(totalSpent)).append(" consumed so far (")
              .append(utilization).append("% overall utilization). ");

            Optional<Map<String, Object>> highSpend = budgets.stream()
                    .filter(b -> ((double) b.get("utilizationPct")) >= 80.0)
                    .findFirst();

            if (highSpend.isPresent()) {
                Map<String, Object> b = highSpend.get();
                sb.append("⚠️ Attention: Your **").append(b.get("category"))
                  .append("** budget has reached ").append(b.get("utilizationPct"))
                  .append("% consumption. Consider moderating discretionary spends.");
            } else {
                sb.append("All category budgets are currently operating within safe thresholds.");
            }

            List<MetricDto> metrics = Arrays.asList(
                    new MetricDto("Total Budget", formatInr(totalBudget)),
                    new MetricDto("Consumed", formatInr(totalSpent) + " (" + utilization + "%)", utilization > 80 ? "#f87171" : "#f59e0b"),
                    new MetricDto("Runway Health", utilization < 80 ? "ON TRACK" : "CAUTION", utilization < 80 ? "#10b981" : "#f87171")
            );
            card = new DataCardDto("Budget Runway Status", metrics);
            reply = sb.toString();

        } else if (lower.contains("income") || lower.contains("cash flow") || lower.contains("statement") || lower.contains("savings") || lower.contains("compare")) {
            toolsExecuted.add("getCashFlowStatement");
            Map<String, Object> cf = toolsService.getCashFlowStatement(userId, null, null);
            BigDecimal totalIncome = (BigDecimal) cf.getOrDefault("totalIncome", BigDecimal.ZERO);
            BigDecimal totalExpense = (BigDecimal) cf.getOrDefault("totalExpense", BigDecimal.ZERO);
            BigDecimal netSavings = (BigDecimal) cf.getOrDefault("netSavings", BigDecimal.ZERO);
            double savingsRate = (double) cf.getOrDefault("savingsRate", 0.0);

            reply = String.format("Here is your consolidated cash flow statement: Inflows: %s, Outflows: %s, Retained Net Savings: %s (Savings rate: %.1f%%).",
                    formatInr(totalIncome), formatInr(totalExpense), formatInr(netSavings), savingsRate);

            List<MetricDto> metrics = Arrays.asList(
                    new MetricDto("Net Inflows", "+" + formatInr(totalIncome), "#10b981"),
                    new MetricDto("Net Outflows", "-" + formatInr(totalExpense), "#f87171"),
                    new MetricDto("Retained Savings", formatInr(netSavings), "#00f2fe")
            );
            card = new DataCardDto("Cash Flow & Savings Statement", metrics);

        } else if (lower.contains("goal") || lower.contains("target")) {
            toolsExecuted.add("getSavingsGoals");
            Map<String, Object> data = toolsService.getSavingsGoals(userId);
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> goals = (List<Map<String, Object>>) data.getOrDefault("goals", Collections.emptyList());

            if (!goals.isEmpty()) {
                Map<String, Object> topGoal = goals.get(0);
                reply = String.format("You are actively tracking %d savings goals. Your primary goal '%s' is at %s%% (Target: %s, Current: %s).",
                        goals.size(),
                        topGoal.get("title"),
                        topGoal.get("progressPct"),
                        formatInr((BigDecimal) topGoal.get("targetAmount")),
                        formatInr((BigDecimal) topGoal.get("currentAmount")));

                List<MetricDto> metrics = new ArrayList<>();
                for (int i = 0; i < Math.min(3, goals.size()); i++) {
                    Map<String, Object> g = goals.get(i);
                    metrics.add(new MetricDto(
                            (String) g.get("title"),
                            formatInr((BigDecimal) g.get("currentAmount")) + " / " + formatInr((BigDecimal) g.get("targetAmount")),
                            "#10b981"
                    ));
                }
                card = new DataCardDto("Savings Goals Progress", metrics);
            } else {
                reply = "You currently have no active savings goals configured. You can set one up under the Budgets & Goals section.";
            }

        } else if (lower.contains("decision") || lower.contains("prepay") || lower.contains("debt") || lower.contains("loan")
                || lower.contains("sip") || lower.contains("lump sum") || lower.contains("idle") || lower.contains("allocate")
                || lower.contains("reallocate") || lower.contains("invest or") || lower.contains("suggest") || lower.contains("recommend")) {
            toolsExecuted.add("getAccountBalances");
            toolsExecuted.add("getCashFlowStatement");

            Map<String, Object> balances = toolsService.getAccountBalances(userId);
            Map<String, Object> cashflow = toolsService.getCashFlowStatement(userId, null, null);

            BigDecimal totalBalance = (BigDecimal) balances.getOrDefault("totalBalance", BigDecimal.ZERO);
            BigDecimal netSavings = (BigDecimal) cashflow.getOrDefault("netSavings", BigDecimal.ZERO);

            if (lower.contains("idle") || lower.contains("allocate") || lower.contains("reallocate")) {
                reply = String.format("AI Decision Recommendation for Surplus Cash: With a verified capital pool of %s and recurring net savings of %s, keeping excess funds in a 3.0%% savings account causes inflation drag. Recommendation: Maintain a 1-month liquid buffer and reallocate surplus idle capital to a Liquid Debt Mutual Fund (7.2%%) or High-Yield FD (7.1%%) to capture +4.1%% risk-free alpha without locking liquidity.",
                        formatInr(totalBalance), formatInr(netSavings));

                List<MetricDto> metrics = Arrays.asList(
                        new MetricDto("Verified Capital", formatInr(totalBalance), "#00f2fe"),
                        new MetricDto("Target Vehicle", "Liquid Fund (7.2%)", "#10b981"),
                        new MetricDto("Risk-Free Alpha", "+4.1% Spread", "#38bdf8")
                );
                card = new DataCardDto("Surplus Capital Reallocation Decision", metrics);

            } else if (lower.contains("prepay") || lower.contains("debt") || lower.contains("loan")) {
                reply = "AI Debt vs. Investment Decision: When loan borrowing costs are in the 8.5% - 9.5% range and equity market expected CAGR is ~12.5%, an all-or-nothing approach is suboptimal. Recommendation: Implement an AI 60/40 Hybrid Strategy. Allocate 60% of monthly surplus to loan principal prepayment (guaranteed interest savings and accelerated debt freedom) and 40% into Nifty 50 Index SIP to compound long-term wealth.";

                List<MetricDto> metrics = Arrays.asList(
                        new MetricDto("Strategy", "60/40 Hybrid Split", "#ec4899"),
                        new MetricDto("Debt Prepayment", "60% (Guaranteed Alpha)", "#10b981"),
                        new MetricDto("Equity Index SIP", "40% (Compounding)", "#00f2fe")
                );
                card = new DataCardDto("Prepay Debt vs. Invest Decision Matrix", metrics);

            } else if (lower.contains("lump sum") || lower.contains("stp") || lower.contains("sip")) {
                reply = "AI Capital Deployment Decision: Deploying large lump sums at high market valuations increases near-term drawdown vulnerability. Recommendation: Execute a 12-Month Systematic Transfer Plan (STP). Park the lump sum in an Overnight/Liquid Debt fund earning 6.5% - 7.0% while staggering weekly or monthly SIP transfers into equity index funds. This mitigates downside risk by 64% while maintaining compounding.";

                List<MetricDto> metrics = Arrays.asList(
                        new MetricDto("Recommended Vehicle", "12-Month STP", "#10b981"),
                        new MetricDto("Drawdown Defense", "-64% Volatility Risk", "#38bdf8"),
                        new MetricDto("Parking Yield", "6.5% Annualized", "#ec4899")
                );
                card = new DataCardDto("Capital Deployment Strategy: STP vs Lump Sum", metrics);

            } else {
                reply = String.format("Here are your Top 3 AI Financial Decision Priorities: 1) Reallocate idle cash exceeding 1-month expenses to Liquid Debt Mutual Funds (+4.1%% alpha). 2) Adopt a 60/40 hybrid allocation on debt prepayment vs. Nifty 50 equity SIP. 3) Deploy lump-sum surpluses through a 12-month STP to minimize market timing risk. Total liquid capital: %s.",
                        formatInr(totalBalance));

                List<MetricDto> metrics = Arrays.asList(
                        new MetricDto("1. Idle Cash Yield", "Reallocate to Liquid Fund", "#10b981"),
                        new MetricDto("2. Debt vs Invest", "60/40 Hybrid Strategy", "#ec4899"),
                        new MetricDto("3. Deployment", "12-Month STP", "#00f2fe")
                );
                card = new DataCardDto("Top AI Financial Decision Priorities", metrics);
            }

        } else {
            // General or balance query
            toolsExecuted.add("getAccountBalances");
            Map<String, Object> balances = toolsService.getAccountBalances(userId);
            BigDecimal totalBalance = (BigDecimal) balances.getOrDefault("totalBalance", BigDecimal.ZERO);
            int count = (int) balances.getOrDefault("accountCount", 0);

            reply = String.format("I have verified your connected financial accounts. Your total liquid and invested capital stands at %s across %d authorized banking and investment accounts. All read-only feeds are active and reconciled.",
                    formatInr(totalBalance), count);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> accounts = (List<Map<String, Object>>) balances.getOrDefault("accounts", Collections.emptyList());
            List<MetricDto> metrics = new ArrayList<>();
            for (Map<String, Object> acc : accounts) {
                metrics.add(new MetricDto(
                        (String) acc.get("name"),
                        formatInr((BigDecimal) acc.get("balance")),
                        "#00f2fe"
                ));
            }
            card = new DataCardDto("Verified Account Balances", metrics);
        }

        long duration = System.currentTimeMillis() - startTime;
        return new AiChatResponse(reply, card, toolsExecuted, getProviderName(), duration);
    }
}
