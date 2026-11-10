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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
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
        // Ensure primary demo user exists with fresh, working BCrypt hash
        String userEmail = "ujjwaldubey29aug@gmail.com";
        String adminEmail = "admin@arthshakti.in";
        String defaultPass = "DemoPass@2026";

        User demoUser = userRepository.findByEmail(userEmail).orElse(null);
        if (demoUser == null) {
            demoUser = new User("usr_001", userEmail, passwordEncoder.encode(defaultPass), "Ujjwal Dubey", Role.USER, "+91 98765 43210");
            userRepository.save(demoUser);
            log.info("Seeded primary user: {}", userEmail);
        } else {
            // Update password hash to guarantee it matches passwordEncoder
            demoUser.setPasswordHash(passwordEncoder.encode(defaultPass));
            userRepository.save(demoUser);
        }

        User adminUser = userRepository.findByEmail(adminEmail).orElse(null);
        if (adminUser == null) {
            adminUser = new User("adm_001", adminEmail, passwordEncoder.encode(defaultPass), "Ujjwal Dubey (Admin)", Role.ADMIN, "+91 99887 76655");
            userRepository.save(adminUser);
            log.info("Seeded primary admin: {}", adminEmail);
        } else {
            adminUser.setPasswordHash(passwordEncoder.encode(defaultPass));
            userRepository.save(adminUser);
        }

        // Also ensure vikram user if present has valid password
        userRepository.findByEmail("vikram.sharma@arthshakti.in").ifPresent(v -> {
            v.setPasswordHash(passwordEncoder.encode(defaultPass));
            userRepository.save(v);
        });

        // Seed accounts if empty for demo user
        if (accountRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            FinancialAccount acc1 = new FinancialAccount("acc_hdfc_01", demoUser, "HDFC Corporate Salary", "HDFC Bank", "•••• 4892", "SALARY", new BigDecimal("215450.00"));
            FinancialAccount acc2 = new FinancialAccount("acc_icici_02", demoUser, "ICICI Emergency Savings", "ICICI Bank", "•••• 9104", "SAVINGS", new BigDecimal("141339.00"));
            FinancialAccount acc3 = new FinancialAccount("acc_zerodha_03", demoUser, "Zerodha Mutual Funds & Equity", "Zerodha Broking Ltd", "•••• 7721", "INVESTMENT", new BigDecimal("100000.00"));
            accountRepository.save(acc1);
            accountRepository.save(acc2);
            accountRepository.save(acc3);
            log.info("Seeded 3 financial accounts for {}", userEmail);
        }

        // Seed budgets if empty
        if (budgetRepository.findByUserIdOrderByCategoryNameAsc(demoUser.getId()).isEmpty()) {
            budgetRepository.save(new Budget("b_01", demoUser, "Food & Dining", new BigDecimal("28000.00"), "2026-10"));
            budgetRepository.save(new Budget("b_02", demoUser, "Shopping & Apparel", new BigDecimal("20000.00"), "2026-10"));
            budgetRepository.save(new Budget("b_03", demoUser, "Utilities & Subscriptions", new BigDecimal("15000.00"), "2026-10"));
            budgetRepository.save(new Budget("b_04", demoUser, "Travel & Mobility", new BigDecimal("12000.00"), "2026-10"));
            budgetRepository.save(new Budget("b_05", demoUser, "Healthcare & Wellness", new BigDecimal("10000.00"), "2026-10"));
            log.info("Seeded 5 budget categories for {}", userEmail);
        }

        // Seed goals if empty
        if (savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            savingsGoalRepository.save(new SavingsGoal("g_01", demoUser, "Emergency Rainy Day Fund", new BigDecimal("300000.00"), new BigDecimal("240000.00"), "Dec 2026", "Security"));
            savingsGoalRepository.save(new SavingsGoal("g_02", demoUser, "Tata Nexon EV Down-payment", new BigDecimal("400000.00"), new BigDecimal("160000.00"), "Jul 2027", "Vehicle"));
            savingsGoalRepository.save(new SavingsGoal("g_03", demoUser, "Annual Family Vacation (Himachal)", new BigDecimal("100000.00"), new BigDecimal("75000.00"), "May 2027", "Leisure"));
            log.info("Seeded 3 savings goals for {}", userEmail);
        }

        // Seed transactions if empty
        if (transactionRepository.findByUserIdOrderByCreatedAtDesc(demoUser.getId()).isEmpty()) {
            transactionRepository.save(new Transaction("tx_101", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Swiggy Gourmet Dinner Delivery", "Swiggy", new BigDecimal("1420.00"), TransactionType.EXPENSE, "Food & Dining", PaymentMethod.UPI, TransactionStatus.VERIFIED, true, "Family dinner"));
            transactionRepository.save(new Transaction("tx_102", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "DMart Supermarket Grocery Restock", "DMart", new BigDecimal("4850.00"), TransactionType.EXPENSE, "Shopping & Apparel", PaymentMethod.DEBIT_CARD, TransactionStatus.VERIFIED, true, "Monthly grocery"));
            transactionRepository.save(new Transaction("tx_103", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Tata Power Monthly Electricity Bill", "Tata Power", new BigDecimal("3450.00"), TransactionType.EXPENSE, "Utilities & Subscriptions", PaymentMethod.AUTO_DEBIT, TransactionStatus.VERIFIED, true, "Electricity meter"));
            transactionRepository.save(new Transaction("tx_104", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Uber Premier Corporate Commute", "Uber", new BigDecimal("890.00"), TransactionType.EXPENSE, "Travel & Mobility", PaymentMethod.UPI, TransactionStatus.VERIFIED, true, "Airport transit"));
            transactionRepository.save(new Transaction("tx_105", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "TCS Tech Consultancy Monthly Retainer", "Tata Consultancy Services", new BigDecimal("125000.00"), TransactionType.INCOME, "Salary & Compensation", PaymentMethod.NET_BANKING, TransactionStatus.VERIFIED, true, "Professional fees"));
            transactionRepository.save(new Transaction("tx_106", demoUser, "acc_zerodha_03", "Zerodha Mutual Funds & Equity", "Nippon India Nifty 50 Index SIP", "Nippon Mutual Fund", new BigDecimal("15000.00"), TransactionType.EXPENSE, "Investment & Capital", PaymentMethod.AUTO_DEBIT, TransactionStatus.VERIFIED, true, "Monthly Index SIP"));
            transactionRepository.save(new Transaction("tx_107", demoUser, "acc_hdfc_01", "HDFC Corporate Salary", "Cult.fit Annual Fitness Pass", "Curefit Healthcare", new BigDecimal("5611.00"), TransactionType.EXPENSE, "Healthcare & Wellness", PaymentMethod.CREDIT_CARD, TransactionStatus.VERIFIED, false, "Gym pass"));
            log.info("Seeded initial transactions for {}", userEmail);
        }
    }
}

