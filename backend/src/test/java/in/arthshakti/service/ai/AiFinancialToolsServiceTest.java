package in.arthshakti.service.ai;

import in.arthshakti.domain.Budget;
import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.domain.SavingsGoal;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.repository.BudgetRepository;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.SavingsGoalRepository;
import in.arthshakti.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiFinancialToolsServiceTest {

    @Mock
    private FinancialAccountRepository accountRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private BudgetRepository budgetRepository;

    @Mock
    private SavingsGoalRepository savingsGoalRepository;

    @InjectMocks
    private AiFinancialToolsService toolsService;

    private User testUser;
    private final String userId = "usr_test_123";

    @BeforeEach
    void setUp() {
        testUser = new User(userId, "test@arthshakti.in", "hash", "Test User", Role.USER, "+919876543210");
    }

    @Test
    @DisplayName("Tool: getAccountBalances returns accurate total and accounts list for authorized user")
    void testGetAccountBalances() {
        FinancialAccount acc1 = new FinancialAccount("acc_1", testUser, "HDFC Salary", "HDFC Bank", "•••• 1234", "SALARY", new BigDecimal("50000.00"));
        FinancialAccount acc2 = new FinancialAccount("acc_2", testUser, "ICICI Savings", "ICICI Bank", "•••• 5678", "SAVINGS", new BigDecimal("25000.00"));

        when(accountRepository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Arrays.asList(acc1, acc2));

        Map<String, Object> result = toolsService.getAccountBalances(userId);

        assertEquals(new BigDecimal("75000.00"), result.get("totalBalance"));
        assertEquals(2, result.get("accountCount"));
        assertNotNull(result.get("accounts"));
    }

    @Test
    @DisplayName("Tool: getSpendingByCategory correctly aggregates expenses and percentages")
    void testGetSpendingByCategory() {
        Transaction t1 = new Transaction("tx_1", testUser, "acc_1", "HDFC", "Grocery", "DMart", new BigDecimal("4000.00"), TransactionType.EXPENSE, "Shopping", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);
        Transaction t2 = new Transaction("tx_2", testUser, "acc_1", "HDFC", "Dining", "Swiggy", new BigDecimal("6000.00"), TransactionType.EXPENSE, "Food", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);

        when(transactionRepository.findFiltered(eq(userId), any(), any(), isNull(), eq(TransactionType.EXPENSE)))
                .thenReturn(Arrays.asList(t1, t2));

        Map<String, Object> result = toolsService.getSpendingByCategory(userId, LocalDateTime.now().minusDays(30), LocalDateTime.now());

        assertEquals(new BigDecimal("10000.00"), result.get("totalExpense"));
        assertEquals(2, result.get("categoryCount"));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> cats = (List<Map<String, Object>>) result.get("categories");
        assertEquals("Food", cats.get(0).get("category"));
        assertEquals(60.0, cats.get(0).get("percentage"));
        assertEquals("Shopping", cats.get(1).get("category"));
        assertEquals(40.0, cats.get(1).get("percentage"));
    }

    @Test
    @DisplayName("Tool: getCashFlowStatement calculates inflows, outflows, and net savings accurately")
    void testGetCashFlowStatement() {
        Transaction inc = new Transaction("tx_inc", testUser, "acc_1", "HDFC", "Salary", "Employer", new BigDecimal("100000.00"), TransactionType.INCOME, "Salary", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, false, null);
        Transaction exp = new Transaction("tx_exp", testUser, "acc_1", "HDFC", "Rent", "Landlord", new BigDecimal("30000.00"), TransactionType.EXPENSE, "Housing", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, false, null);

        when(transactionRepository.findFiltered(eq(userId), isNull(), isNull(), isNull(), isNull()))
                .thenReturn(Arrays.asList(inc, exp));

        Map<String, Object> result = toolsService.getCashFlowStatement(userId, null, null);

        assertEquals(new BigDecimal("100000.00"), result.get("totalIncome"));
        assertEquals(new BigDecimal("30000.00"), result.get("totalExpense"));
        assertEquals(new BigDecimal("70000.00"), result.get("netSavings"));
        assertEquals(70.0, result.get("savingsRate"));
    }

    @Test
    @DisplayName("Tool: getBudgetRunway alerts on categories exceeding 80% threshold")
    void testGetBudgetRunway() {
        Budget b1 = new Budget("b_1", testUser, "Dining", new BigDecimal("10000.00"), "2026-10");
        when(budgetRepository.findByUserIdOrderByCategoryNameAsc(userId)).thenReturn(Collections.singletonList(b1));
        when(transactionRepository.sumExpenseByUserIdAndCategory(userId, "Dining")).thenReturn(new BigDecimal("8500.00"));

        Map<String, Object> result = toolsService.getBudgetRunway(userId, "2026-10");

        assertEquals(new BigDecimal("10000.00"), result.get("totalBudget"));
        assertEquals(new BigDecimal("8500.00"), result.get("totalSpent"));
        assertEquals(85.0, result.get("overallUtilizationPct"));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> budgets = (List<Map<String, Object>>) result.get("budgets");
        assertEquals("WARNING", budgets.get(0).get("status"));
    }

    @Test
    @DisplayName("Tool: getSavingsGoals calculates milestone completion progress percentage")
    void testGetSavingsGoals() {
        SavingsGoal g = new SavingsGoal("g_1", testUser, "Emergency Fund", new BigDecimal("200000.00"), new BigDecimal("150000.00"), "Dec 2026", "Security");
        when(savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.singletonList(g));

        Map<String, Object> result = toolsService.getSavingsGoals(userId);

        assertEquals(1, result.get("goalCount"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> goals = (List<Map<String, Object>>) result.get("goals");
        assertEquals(75.0, goals.get(0).get("progressPct"));
    }
}
