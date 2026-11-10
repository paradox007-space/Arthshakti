package in.arthshakti.service.ai;

import in.arthshakti.domain.Budget;
import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.domain.SavingsGoal;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.repository.BudgetRepository;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.SavingsGoalRepository;
import in.arthshakti.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Secure, strictly read-only financial tools service for Arth AI.
 * Every tool requires an authenticated userId parameter, guaranteeing complete tenant isolation.
 * No write or mutation methods exist in this service.
 */
@Service
@Transactional(readOnly = true)
@SuppressWarnings("null")
public class AiFinancialToolsService {

    private final FinancialAccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;

    public AiFinancialToolsService(FinancialAccountRepository accountRepository,
                                  TransactionRepository transactionRepository,
                                  BudgetRepository budgetRepository,
                                  SavingsGoalRepository savingsGoalRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.savingsGoalRepository = savingsGoalRepository;
    }

    /**
     * Tool 1: Get consolidated account balances and liquid capital.
     */
    public Map<String, Object> getAccountBalances(String userId) {
        List<FinancialAccount> accounts = accountRepository.findByUserIdOrderByCreatedAtDesc(userId);
        BigDecimal totalBalance = accounts.stream()
                .map(FinancialAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Map<String, Object>> accountSummaries = accounts.stream().map(a -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", a.getId());
            map.put("name", a.getName());
            map.put("bankName", a.getBankName());
            map.put("accountNumberMasked", a.getAccountNumberMasked());
            map.put("accountType", a.getAccountType());
            map.put("balance", a.getBalance());
            map.put("syncStatus", a.getSyncStatus());
            return map;
        }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalBalance", totalBalance);
        result.put("accountCount", accounts.size());
        result.put("accounts", accountSummaries);
        return result;
    }

    /**
     * Tool 2: Category outflow breakdown and top expense drivers.
     */
    public Map<String, Object> getSpendingByCategory(String userId, LocalDateTime start, LocalDateTime end) {
        List<Transaction> expenses = transactionRepository.findFiltered(userId, start, end, null, TransactionType.EXPENSE);
        BigDecimal totalExpense = expenses.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> categorySums = new HashMap<>();
        Map<String, Integer> categoryCounts = new HashMap<>();

        for (Transaction t : expenses) {
            categorySums.merge(t.getCategory(), t.getAmount(), BigDecimal::add);
            categoryCounts.merge(t.getCategory(), 1, Integer::sum);
        }

        List<Map<String, Object>> breakdown = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> entry : categorySums.entrySet()) {
            Map<String, Object> catMap = new LinkedHashMap<>();
            catMap.put("category", entry.getKey());
            catMap.put("amount", entry.getValue());
            catMap.put("transactionCount", categoryCounts.get(entry.getKey()));
            double pct = totalExpense.compareTo(BigDecimal.ZERO) > 0
                    ? entry.getValue().divide(totalExpense, 4, RoundingMode.HALF_UP).doubleValue() * 100
                    : 0.0;
            catMap.put("percentage", Math.round(pct * 10.0) / 10.0);
            breakdown.add(catMap);
        }

        breakdown.sort((a, b) -> ((BigDecimal) b.get("amount")).compareTo((BigDecimal) a.get("amount")));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalExpense", totalExpense);
        result.put("categoryCount", categorySums.size());
        result.put("categories", breakdown);
        return result;
    }

    /**
     * Tool 3: Consolidated cashflow statement (inflows, outflows, net retained savings).
     */
    public Map<String, Object> getCashFlowStatement(String userId, LocalDateTime start, LocalDateTime end) {
        List<Transaction> all = transactionRepository.findFiltered(userId, start, end, null, null);

        BigDecimal totalIncome = all.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpense = all.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal netSavings = totalIncome.subtract(totalExpense);
        double savingsRate = totalIncome.compareTo(BigDecimal.ZERO) > 0
                ? netSavings.divide(totalIncome, 4, RoundingMode.HALF_UP).doubleValue() * 100.0
                : 0.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalIncome", totalIncome);
        result.put("totalExpense", totalExpense);
        result.put("netSavings", netSavings);
        result.put("savingsRate", Math.round(savingsRate * 10.0) / 10.0);
        result.put("transactionCount", all.size());
        return result;
    }

    /**
     * Tool 4: Budget runway and category threshold consumption.
     */
    public Map<String, Object> getBudgetRunway(String userId, String monthYear) {
        List<Budget> budgets = budgetRepository.findByUserIdOrderByCategoryNameAsc(userId);
        BigDecimal totalBudget = budgets.stream()
                .map(Budget::getAllocatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Map<String, Object>> budgetDetails = new ArrayList<>();
        BigDecimal totalSpent = BigDecimal.ZERO;

        for (Budget b : budgets) {
            BigDecimal spent = transactionRepository.sumExpenseByUserIdAndCategory(userId, b.getCategoryName());
            totalSpent = totalSpent.add(spent);

            BigDecimal remaining = b.getAllocatedAmount().subtract(spent);
            double pct = b.getAllocatedAmount().compareTo(BigDecimal.ZERO) > 0
                    ? spent.divide(b.getAllocatedAmount(), 4, RoundingMode.HALF_UP).doubleValue() * 100
                    : 0.0;

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("category", b.getCategoryName());
            item.put("allocated", b.getAllocatedAmount());
            item.put("spent", spent);
            item.put("remaining", remaining);
            item.put("utilizationPct", Math.round(pct * 10.0) / 10.0);
            item.put("status", pct >= 100 ? "EXCEEDED" : (pct >= 80 ? "WARNING" : "HEALTHY"));
            budgetDetails.add(item);
        }

        double overallPct = totalBudget.compareTo(BigDecimal.ZERO) > 0
                ? totalSpent.divide(totalBudget, 4, RoundingMode.HALF_UP).doubleValue() * 100
                : 0.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalBudget", totalBudget);
        result.put("totalSpent", totalSpent);
        result.put("overallUtilizationPct", Math.round(overallPct * 10.0) / 10.0);
        result.put("budgets", budgetDetails);
        return result;
    }

    /**
     * Tool 5: Savings goals progress tracking.
     */
    public Map<String, Object> getSavingsGoals(String userId) {
        List<SavingsGoal> goals = savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<Map<String, Object>> goalList = goals.stream().map(g -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", g.getId());
            m.put("title", g.getTitle());
            m.put("targetAmount", g.getTargetAmount());
            m.put("currentAmount", g.getCurrentAmount());
            m.put("deadline", g.getDeadline());
            m.put("category", g.getCategory());
            double pct = g.getTargetAmount().compareTo(BigDecimal.ZERO) > 0
                    ? g.getCurrentAmount().divide(g.getTargetAmount(), 4, RoundingMode.HALF_UP).doubleValue() * 100
                    : 0.0;
            m.put("progressPct", Math.round(pct * 10.0) / 10.0);
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("goalCount", goals.size());
        result.put("goals", goalList);
        return result;
    }

    /**
     * Tool 6: Recent transactions ledger entries.
     */
    public List<Map<String, Object>> getRecentTransactions(String userId, int limit) {
        List<Transaction> list = transactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return list.stream().limit(Math.max(1, limit)).map(t -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", t.getId());
            map.put("accountName", t.getAccountName());
            map.put("description", t.getDescription());
            map.put("merchant", t.getMerchant());
            map.put("amount", t.getAmount());
            map.put("type", t.getType().name());
            map.put("category", t.getCategory());
            map.put("paymentMethod", t.getPaymentMethod().name());
            map.put("status", t.getStatus().name());
            map.put("createdAt", t.getCreatedAt().toString());
            return map;
        }).collect(Collectors.toList());
    }
}
