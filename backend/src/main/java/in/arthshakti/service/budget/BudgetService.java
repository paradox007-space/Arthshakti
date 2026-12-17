package in.arthshakti.service.budget;

import in.arthshakti.domain.Budget;
import in.arthshakti.domain.User;
import in.arthshakti.dto.budget.BudgetDto;
import in.arthshakti.dto.budget.CreateBudgetRequest;
import in.arthshakti.exception.ResourceNotFoundException;
import in.arthshakti.repository.BudgetRepository;
import in.arthshakti.repository.TransactionRepository;
import in.arthshakti.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    private static final Map<String, String[]> CATEGORY_METADATA = new HashMap<>();
    static {
        CATEGORY_METADATA.put("Food & Dining", new String[]{"#d9b99b", "Utensils"});
        CATEGORY_METADATA.put("Shopping & Apparel", new String[]{"var(--brand-red)", "ShoppingBag"});
        CATEGORY_METADATA.put("Utilities & Subscriptions", new String[]{"var(--brand-red)", "Zap"});
        CATEGORY_METADATA.put("Travel & Mobility", new String[]{"#E85D2F", "Car"});
        CATEGORY_METADATA.put("Healthcare & Wellness", new String[]{"#10b981", "HeartPulse"});
    }

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository,
                         UserRepository userRepository) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<BudgetDto> getBudgets(String userId, String monthYear) {
        List<Budget> budgets = budgetRepository.findByUserIdOrderByCategoryNameAsc(userId);
        return budgets.stream().map(b -> mapToDto(b, userId)).collect(Collectors.toList());
    }

    public BudgetDto createOrUpdateBudget(String userId, CreateBudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        String monthYear = request.getMonthYear() != null ? request.getMonthYear() : "2026-10";
        Optional<Budget> existing = budgetRepository.findByUserIdAndCategoryName(userId, request.getCategoryName());

        Budget budget;
        if (existing.isPresent()) {
            budget = existing.get();
            budget.setAllocatedAmount(request.getAllocatedAmount());
            budget.setMonthYear(monthYear);
        } else {
            String bId = "b_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
            budget = new Budget(bId, user, request.getCategoryName(), request.getAllocatedAmount(), monthYear);
        }

        Budget saved = budgetRepository.save(budget);
        return mapToDto(saved, userId);
    }

    public void deleteBudget(String id, String userId) {
        Budget b = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found: " + id));
        budgetRepository.delete(b);
    }

    private BudgetDto mapToDto(Budget b, String userId) {
        BigDecimal spent = transactionRepository.sumExpenseByUserIdAndCategory(userId, b.getCategoryName());
        if (spent == null) spent = BigDecimal.ZERO;

        BigDecimal remaining = b.getAllocatedAmount().subtract(spent);
        double utilization = b.getAllocatedAmount().compareTo(BigDecimal.ZERO) > 0
                ? spent.divide(b.getAllocatedAmount(), 4, RoundingMode.HALF_UP).doubleValue() * 100
                : 0.0;
        utilization = Math.round(utilization * 10.0) / 10.0;

        String status = utilization >= 100.0 ? "EXCEEDED" : (utilization >= 80.0 ? "WARNING" : "HEALTHY");
        String[] meta = CATEGORY_METADATA.getOrDefault(b.getCategoryName(), new String[]{"var(--brand-red)", "Tag"});

        return new BudgetDto(
                b.getId(),
                b.getCategoryName(),
                b.getAllocatedAmount(),
                spent,
                remaining,
                utilization,
                b.getMonthYear(),
                status,
                meta[0],
                meta[1]
        );
    }
}

