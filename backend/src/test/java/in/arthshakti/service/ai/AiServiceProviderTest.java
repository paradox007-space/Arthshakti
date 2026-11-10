package in.arthshakti.service.ai;

import in.arthshakti.domain.Budget;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.dto.ai.AiChatResponse;
import in.arthshakti.repository.BudgetRepository;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.SavingsGoalRepository;
import in.arthshakti.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiServiceProviderTest {

    @Mock
    private FinancialAccountRepository accountRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private BudgetRepository budgetRepository;

    @Mock
    private SavingsGoalRepository savingsGoalRepository;

    private RuleBasedFallbackAiService fallbackAiService;

    private final String userId = "usr_001";
    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User(userId, "test@arthshakti.in", "hash", "Test User", Role.USER, "+919876543210");
        AiFinancialToolsService toolsService = new AiFinancialToolsService(
                accountRepository, transactionRepository, budgetRepository, savingsGoalRepository
        );
        fallbackAiService = new RuleBasedFallbackAiService(toolsService);
    }

    @Test
    @DisplayName("Fallback AI: Spending category query executes getSpendingByCategory and produces DataCard")
    void testSpendingCategoryQuery() {
        Transaction t1 = new Transaction("tx_1", testUser, "acc_1", "HDFC", "Food", "Swiggy", new BigDecimal("25000.00"), TransactionType.EXPENSE, "Food & Dining", PaymentMethod.UPI, TransactionStatus.VERIFIED, false, null);
        when(transactionRepository.findFiltered(eq(userId), any(), any(), isNull(), eq(TransactionType.EXPENSE)))
                .thenReturn(Collections.singletonList(t1));

        AiChatResponse response = fallbackAiService.chat(userId, "Where did my money go by category?", Collections.emptyList());

        assertNotNull(response);
        assertTrue(response.getToolsExecuted().contains("getSpendingByCategory"));
        assertNotNull(response.getDataCard());
        assertEquals("Top Outflow Breakdown", response.getDataCard().getTitle());
        assertTrue(response.getReply().contains("Food & Dining"));
    }

    @Test
    @DisplayName("Fallback AI: Budget query executes getBudgetRunway and alerts when utilization is high")
    void testBudgetQuery() {
        Budget b = new Budget("b_1", testUser, "Shopping", new BigDecimal("100000.00"), "2026-10");
        when(budgetRepository.findByUserIdOrderByCategoryNameAsc(userId)).thenReturn(Collections.singletonList(b));
        when(transactionRepository.sumExpenseByUserIdAndCategory(userId, "Shopping")).thenReturn(new BigDecimal("85000.00"));

        AiChatResponse response = fallbackAiService.chat(userId, "What is my budget runway?", Collections.emptyList());

        assertNotNull(response);
        assertTrue(response.getToolsExecuted().contains("getBudgetRunway"));
        assertNotNull(response.getDataCard());
        assertEquals("Budget Runway Status", response.getDataCard().getTitle());
        assertTrue(response.getReply().contains("Shopping"));
    }

    @Test
    @DisplayName("Fallback AI: Cashflow query executes getCashFlowStatement with accurate totals")
    void testCashflowQuery() {
        Transaction inc = new Transaction("tx_inc", testUser, "acc_1", "HDFC", "Salary", "TCS", new BigDecimal("125000.00"), TransactionType.INCOME, "Salary", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, false, null);
        Transaction exp = new Transaction("tx_exp", testUser, "acc_1", "HDFC", "Rent", "Landlord", new BigDecimal("65000.00"), TransactionType.EXPENSE, "Housing", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, false, null);

        when(transactionRepository.findFiltered(eq(userId), isNull(), isNull(), isNull(), isNull()))
                .thenReturn(Arrays.asList(inc, exp));

        AiChatResponse response = fallbackAiService.chat(userId, "Show me my cashflow statement and savings", Collections.emptyList());

        assertNotNull(response);
        assertTrue(response.getToolsExecuted().contains("getCashFlowStatement"));
        assertNotNull(response.getDataCard());
        assertTrue(response.getReply().contains("48.0%"));
    }

    @Test
    @DisplayName("Fallback AI: Decision making query executes balance & cashflow and produces decision DataCard")
    void testDecisionMakingIdleCashQuery() {
        in.arthshakti.domain.FinancialAccount acc = new in.arthshakti.domain.FinancialAccount(
                "acc_1", testUser, "HDFC Salary", "HDFC Bank", "•••• 4892",
                "SALARY", new BigDecimal("215000.00"), "SYNCED", true
        );
        when(accountRepository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.singletonList(acc));
        when(transactionRepository.findFiltered(eq(userId), isNull(), isNull(), isNull(), isNull())).thenReturn(Collections.emptyList());

        AiChatResponse response = fallbackAiService.chat(userId, "How should I allocate my idle cash surplus?", Collections.emptyList());

        assertNotNull(response);
        assertTrue(response.getToolsExecuted().contains("getAccountBalances"));
        assertTrue(response.getToolsExecuted().contains("getCashFlowStatement"));
        assertNotNull(response.getDataCard());
        assertEquals("Surplus Capital Reallocation Decision", response.getDataCard().getTitle());
        assertTrue(response.getReply().contains("Liquid Debt Mutual Fund"));
    }

    @Test
    @DisplayName("Fallback AI: Prepay debt vs invest query produces hybrid recommendation matrix")
    void testDecisionPrepayDebtVsInvest() {
        in.arthshakti.domain.FinancialAccount acc = new in.arthshakti.domain.FinancialAccount(
                "acc_1", testUser, "HDFC Salary", "HDFC Bank", "•••• 4892",
                "SALARY", new BigDecimal("150000.00"), "SYNCED", true
        );
        when(accountRepository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.singletonList(acc));
        when(transactionRepository.findFiltered(eq(userId), isNull(), isNull(), isNull(), isNull())).thenReturn(Collections.emptyList());

        AiChatResponse response = fallbackAiService.chat(userId, "Should I prepay my debt or invest in an equity SIP?", Collections.emptyList());

        assertNotNull(response);
        assertNotNull(response.getDataCard());
        assertEquals("Prepay Debt vs. Invest Decision Matrix", response.getDataCard().getTitle());
        assertTrue(response.getReply().contains("60/40 Hybrid Strategy"));
    }
}
