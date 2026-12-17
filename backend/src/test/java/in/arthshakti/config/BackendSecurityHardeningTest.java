package in.arthshakti.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.dto.transaction.CreateTransactionRequest;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.TransactionRepository;
import in.arthshakti.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "arthshakti.security.jwt.secret=dGVzdC1qd3Qtc2VjcmV0LWZvci11bml0LXRlc3RzLW9ubHktMjU2Yml0cw=="
})
@AutoConfigureMockMvc
@SuppressWarnings("null")
class BackendSecurityHardeningTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FinancialAccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("H2 Console is denied outside dev profile (even for authenticated users)")
    void h2ConsoleDeniedInDefaultProfile() throws Exception {
        User user = createTestUser("h2test1");
        String token = "Bearer " + jwtTokenProvider.generateToken(user);

        mockMvc.perform(get("/h2-console/login.do"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/h2-console/login.do")
                        .header("Authorization", token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Missing JWT secret prevents application startup")
    void missingJwtSecretPreventsStartup() {
        new ApplicationContextRunner()
                .withUserConfiguration(JwtTokenProvider.class)
                .run(context -> {
                    assertThat(context).hasFailed();
                    assertThat(context.getStartupFailure())
                            .hasCauseInstanceOf(IllegalStateException.class);
                });

        new ApplicationContextRunner()
                .withPropertyValues("arthshakti.security.jwt.secret=")
                .withUserConfiguration(JwtTokenProvider.class)
                .run(context -> {
                    assertThat(context).hasFailed();
                    assertThat(context.getStartupFailure())
                            .hasCauseInstanceOf(IllegalStateException.class);
                });
    }

    @Test
    @DisplayName("User cannot associate a transaction with another user's account on update")
    void userCannotAssociateTransactionWithAnotherUsersAccount() throws Exception {
        User owner = createTestUser("ownerA");
        User otherUser = createTestUser("otherB");

        FinancialAccount ownerAccount = accountRepository.save(new FinancialAccount(
                "acc_" + shortId(), owner, "Owner Checking", "HDFC Bank", "•••• 1111", "SAVINGS", new BigDecimal("5000.00")
        ));
        FinancialAccount otherAccount = accountRepository.save(new FinancialAccount(
                "acc_" + shortId(), otherUser, "Other Secret Account", "ICICI Bank", "•••• 2222", "SAVINGS", new BigDecimal("99000.00")
        ));

        Transaction tx = transactionRepository.save(new Transaction(
                "tx_" + shortId(), owner, ownerAccount.getId(), ownerAccount.getName(),
                "Original Lunch", "Cafe", new BigDecimal("250.00"),
                TransactionType.EXPENSE, "Food & Dining", PaymentMethod.UPI,
                TransactionStatus.VERIFIED, false, null
        ));

        CreateTransactionRequest updateReq = new CreateTransactionRequest();
        updateReq.setDescription("Hijack Attempt");
        updateReq.setAmount(new BigDecimal("250.00"));
        updateReq.setType("EXPENSE");
        updateReq.setCategory("Food & Dining");
        updateReq.setAccount("Spoofed Name");
        updateReq.setAccountId(otherAccount.getId());

        String ownerToken = "Bearer " + jwtTokenProvider.generateToken(owner);

        mockMvc.perform(put("/api/transactions/" + tx.getId())
                        .header("Authorization", ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isForbidden());

        Transaction unchanged = transactionRepository.findById(tx.getId()).orElseThrow();
        assertThat(unchanged.getAccountId()).isEqualTo(ownerAccount.getId());
        assertThat(unchanged.getAccountName()).isEqualTo("Owner Checking");
        assertThat(unchanged.getDescription()).isEqualTo("Original Lunch");
    }

    @Test
    @DisplayName("User can update transaction using their own account and server ignores spoofed accountName")
    void userCanUpdateTransactionWithOwnAccount() throws Exception {
        User owner = createTestUser("ownerC");

        FinancialAccount account1 = accountRepository.save(new FinancialAccount(
                "acc_" + shortId(), owner, "Primary Salary", "HDFC Bank", "•••• 3333", "SALARY", new BigDecimal("10000.00")
        ));
        FinancialAccount account2 = accountRepository.save(new FinancialAccount(
                "acc_" + shortId(), owner, "Secondary Savings", "SBI", "•••• 4444", "SAVINGS", new BigDecimal("20000.00")
        ));

        Transaction tx = transactionRepository.save(new Transaction(
                "tx_" + shortId(), owner, account1.getId(), account1.getName(),
                "Initial Grocery", "DMart", new BigDecimal("500.00"),
                TransactionType.EXPENSE, "Shopping & Apparel", PaymentMethod.UPI,
                TransactionStatus.VERIFIED, false, null
        ));

        CreateTransactionRequest updateReq = new CreateTransactionRequest();
        updateReq.setDescription("Updated Grocery");
        updateReq.setAmount(new BigDecimal("650.00"));
        updateReq.setType("EXPENSE");
        updateReq.setCategory("Shopping & Apparel");
        updateReq.setAccount("Frontend Spoofed Name");
        updateReq.setAccountId(account2.getId());

        String ownerToken = "Bearer " + jwtTokenProvider.generateToken(owner);

        mockMvc.perform(put("/api/transactions/" + tx.getId())
                        .header("Authorization", ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Updated Grocery"))
                .andExpect(jsonPath("$.account").value("Secondary Savings"));

        Transaction updated = transactionRepository.findById(tx.getId()).orElseThrow();
        assertThat(updated.getAccountId()).isEqualTo(account2.getId());
        assertThat(updated.getAccountName()).isEqualTo("Secondary Savings");
    }

    private User createTestUser(String prefix) {
        String id = "usr_" + shortId();
        return userRepository.save(new User(
                id,
                prefix + "_" + id + "@test.local",
                "$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG",
                "Test " + prefix,
                Role.USER,
                null
        ));
    }

    private String shortId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }
}
