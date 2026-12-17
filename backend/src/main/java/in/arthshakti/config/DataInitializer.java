package in.arthshakti.config;

import in.arthshakti.domain.*;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Component
@ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true", matchIfMissing = false)
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final FinancialAccountRepository accountRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final TransactionRepository transactionRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           FinancialAccountRepository accountRepository,
                           BudgetRepository budgetRepository,
                           SavingsGoalRepository savingsGoalRepository,
                           TransactionRepository transactionRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.budgetRepository = budgetRepository;
        this.savingsGoalRepository = savingsGoalRepository;
        this.transactionRepository = transactionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String userEmail = "ujjwaldubey29aug@gmail.com";
        String adminEmail = "admin@arthshakti.in";
        String defaultPass = "DemoPass@2026";

        User demoUser = userRepository.findByEmail(userEmail).orElse(null);
        if (demoUser == null) {
            String demoUserId = resolveAvailableUserId("usr_demo_001");
            demoUser = new User(demoUserId, userEmail, passwordEncoder.encode(defaultPass), "Ujjwal Dubey", Role.USER, "+91 98765 43210");
            userRepository.save(demoUser);
            log.info("Seeded primary demo user: {}", userEmail);
        }

        User adminUser = userRepository.findByEmail(adminEmail).orElse(null);
        if (adminUser == null) {
            String adminUserId = resolveAvailableUserId("adm_001");
            adminUser = new User(adminUserId, adminEmail, passwordEncoder.encode(defaultPass), "Ujjwal Dubey (Admin)", Role.ADMIN, "+91 99887 76655");
            userRepository.save(adminUser);
            log.info("Seeded primary demo admin: {}", adminEmail);
        }

        // Seed accounts only if empty for demo user and IDs do not already exist
        if (accountRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            saveAccountIfAbsent(new FinancialAccount("acc_hdfc_01", demoUser, "HDFC Corporate Salary", "HDFC Bank", "•••• 4892", "SALARY", new BigDecimal("215450.00")));
            saveAccountIfAbsent(new FinancialAccount("acc_icici_02", demoUser, "ICICI Emergency Savings", "ICICI Bank", "•••• 9104", "SAVINGS", new BigDecimal("141339.00")));
            saveAccountIfAbsent(new FinancialAccount("acc_zerodha_03", demoUser, "Zerodha Mutual Funds & Equity", "Zerodha Broking Ltd", "•••• 7721", "INVESTMENT", new BigDecimal("100000.00")));
        }

        // Seed budgets only if empty for demo user and IDs do not already exist
        if (budgetRepository.findByUserIdOrderByCategoryNameAsc(demoUser.getId()).isEmpty()) {
            saveBudgetIfAbsent(new Budget("b_01", demoUser, "Food & Dining", new BigDecimal("28000.00"), "2026-10"));
            saveBudgetIfAbsent(new Budget("b_02", demoUser, "Shopping & Apparel", new BigDecimal("20000.00"), "2026-10"));
            saveBudgetIfAbsent(new Budget("b_03", demoUser, "Utilities & Subscriptions", new BigDecimal("15000.00"), "2026-10"));
            saveBudgetIfAbsent(new Budget("b_04", demoUser, "Travel & Mobility", new BigDecimal("12000.00"), "2026-10"));
            saveBudgetIfAbsent(new Budget("b_05", demoUser, "Healthcare & Wellness", new BigDecimal("10000.00"), "2026-10"));
        }

        // Seed goals only if empty for demo user and IDs do not already exist
        if (savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            saveGoalIfAbsent(new SavingsGoal("g_01", demoUser, "Emergency Rainy Day Fund", new BigDecimal("300000.00"), new BigDecimal("240000.00"), "Dec 2026", "Security"));
            saveGoalIfAbsent(new SavingsGoal("g_02", demoUser, "Tata Nexon EV Down-payment", new BigDecimal("400000.00"), new BigDecimal("160000.00"), "Jul 2027", "Vehicle"));
            saveGoalIfAbsent(new SavingsGoal("g_03", demoUser, "Annual Family Vacation (Himachal)", new BigDecimal("100000.00"), new BigDecimal("75000.00"), "May 2027", "Leisure"));
        }

        // Seed transactions only if empty for demo user and IDs do not already exist
        if (transactionRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            saveTransactionIfAbsent(new Transaction("tx_101", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Swiggy Gourmet Dinner Delivery", "Swiggy", new BigDecimal("1420.00"), TransactionType.EXPENSE, "Food & Dining", PaymentMethod.UPI, TransactionStatus.VERIFIED, true, "Family dinner"));
            saveTransactionIfAbsent(new Transaction("tx_102", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "DMart Supermarket Grocery Restock", "DMart", new BigDecimal("4850.00"), TransactionType.EXPENSE, "Shopping & Apparel", PaymentMethod.DEBIT_CARD, TransactionStatus.VERIFIED, true, "Monthly grocery"));
            saveTransactionIfAbsent(new Transaction("tx_103", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Tata Power Monthly Electricity Bill", "Tata Power", new BigDecimal("3450.00"), TransactionType.EXPENSE, "Utilities & Subscriptions", PaymentMethod.AUTO_DEBIT, TransactionStatus.VERIFIED, true, "Electricity meter"));
            saveTransactionIfAbsent(new Transaction("tx_104", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Uber Premier Corporate Commute", "Uber", new BigDecimal("890.00"), TransactionType.EXPENSE, "Travel & Mobility", PaymentMethod.UPI, TransactionStatus.VERIFIED, true, "Airport transit"));
            saveTransactionIfAbsent(new Transaction("tx_105", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "TCS Tech Consultancy Monthly Retainer", "Tata Consultancy Services", new BigDecimal("125000.00"), TransactionType.INCOME, "Salary & Compensation", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, true, "Professional fees"));
            saveTransactionIfAbsent(new Transaction("tx_106", demoUser, "acc_zerodha_03", "Zerodha Mutual Funds & Equity", "Nippon India Nifty 50 Index SIP", "Nippon Mutual Fund", new BigDecimal("15000.00"), TransactionType.EXPENSE, "Investment & Capital", PaymentMethod.AUTO_DEBIT, TransactionStatus.VERIFIED, true, "Monthly Index SIP"));
            saveTransactionIfAbsent(new Transaction("tx_107", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Cult.fit Annual Fitness Pass", "Curefit Healthcare", new BigDecimal("5611.00"), TransactionType.EXPENSE, "Healthcare & Wellness", PaymentMethod.CREDIT_CARD, TransactionStatus.VERIFIED, false, "Gym pass"));
        }
    }

    private String resolveAvailableUserId(@NonNull String preferredId) {
        if (!userRepository.existsById(preferredId)) {
            return preferredId;
        }
        return "usr_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }

    private void saveAccountIfAbsent(FinancialAccount account) {
        String id = account.getId();
        if (id != null && !accountRepository.existsById(id)) {
            accountRepository.save(account);
        }
    }

    private void saveBudgetIfAbsent(Budget budget) {
        String id = budget.getId();
        if (id != null && !budgetRepository.existsById(id)) {
            budgetRepository.save(budget);
        }
    }

    private void saveGoalIfAbsent(SavingsGoal goal) {
        String id = goal.getId();
        if (id != null && !savingsGoalRepository.existsById(id)) {
            savingsGoalRepository.save(goal);
        }
    }

    private void saveTransactionIfAbsent(Transaction transaction) {
        String id = transaction.getId();
        if (id != null && !transactionRepository.existsById(id)) {
            transactionRepository.save(transaction);
        }
    }
}

