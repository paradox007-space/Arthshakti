package in.arthshakti.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.arthshakti.domain.*;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.dto.account.CreateAccountRequest;
import in.arthshakti.dto.auth.RegisterRequest;
import in.arthshakti.dto.budget.CreateBudgetRequest;
import in.arthshakti.dto.goal.ContributeGoalRequest;
import in.arthshakti.dto.goal.CreateGoalRequest;
import in.arthshakti.dto.transaction.CreateTransactionRequest;
import in.arthshakti.repository.*;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.crypto.SecretKey;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:arthshakti_iso_${random.uuid};MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "spring.flyway.enabled=true",
        "app.demo-data.enabled=false",
        "arthshakti.security.jwt.secret=dGVzdC1qd3Qtc2VjcmV0LWZvci1pc29sYXRpb24tdGVzdHMtb25seS0yNTZiaXRz"
})
@AutoConfigureMockMvc
@SuppressWarnings("null")
class MultiUserIsolationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FinancialAccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private SavingsGoalRepository savingsGoalRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Value("${arthshakti.security.jwt.secret}")
    private String jwtSecret;

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    @Test
    @DisplayName("A & B: Isolated H2 + Flyway registration creates Role.USER with zero financial records")
    void registrationCreatesUserWithZeroFinancialRecords() throws Exception {
        assertThat(datasourceUrl).startsWith("jdbc:h2:mem:arthshakti_iso_");

        String email = "reg_" + shortId() + "@iso.test";
        RegisterRequest req = new RegisterRequest(email, "SecurePass@123", "New Isolated User", "+91 90000 00001");

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.userId").isNotEmpty())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String userId = json.get("userId").asText();
        String token = "Bearer " + json.get("token").asText();

        // Database verification: User has Role.USER and zero financial records
        User savedUser = userRepository.findById(userId).orElseThrow();
        assertThat(savedUser.getRole()).isEqualTo(Role.USER);
        assertThat(accountRepository.findByUserIdOrderByCreatedAtDesc(userId)).isEmpty();
        assertThat(transactionRepository.findByUserIdOrderByCreatedAtDesc(userId)).isEmpty();
        assertThat(budgetRepository.findByUserIdOrderByCategoryNameAsc(userId)).isEmpty();
        assertThat(savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId)).isEmpty();

        // API verification: empty arrays returned
        mockMvc.perform(get("/api/accounts").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/transactions").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/budgets").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/goals").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    @DisplayName("C & F: Two-user isolation across accounts, transactions, budgets, goals, and DB ownership")
    void twoUserIsolationAndDatabaseOwnership() throws Exception {
        AuthSession userA = registerUser("userA");
        AuthSession userB = registerUser("userB");

        // Create records for User A
        String accAId = createAccount(userA.token, "User A Salary", "HDFC Bank", "1111", "SALARY", "50000.00");
        String txAId = createTransaction(userA.token, "User A Expense", "1200.00", "EXPENSE", "Food & Dining", "User A Salary");
        String budgetAId = createBudget(userA.token, "Food & Dining", "10000.00", "2026-12");
        String goalAId = createGoal(userA.token, "User A Laptop", "80000.00", "10000.00");

        // Create records for User B
        String accBId = createAccount(userB.token, "User B Savings", "ICICI Bank", "2222", "SAVINGS", "90000.00");
        String txBId = createTransaction(userB.token, "User B Private Tx", "4500.00", "EXPENSE", "Shopping", "User B Savings");
        String budgetBId = createBudget(userB.token, "Shopping", "25000.00", "2026-12");
        String goalBId = createGoal(userB.token, "User B Emergency", "200000.00", "50000.00");

        // User A retrieves only User A's accounts; User B retrieves only User B's accounts
        mockMvc.perform(get("/api/accounts").header("Authorization", userA.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(accAId));

        mockMvc.perform(get("/api/accounts").header("Authorization", userB.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(accBId));

        // User A retrieves only User A's transaction
        mockMvc.perform(get("/api/transactions").header("Authorization", userA.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(txAId));

        // User A cannot sync or delete User B's account (404 Not Found)
        mockMvc.perform(post("/api/accounts/" + accBId + "/sync").header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/accounts/" + accBId).header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        // User A cannot retrieve, update, or delete User B's transaction (404 Not Found)
        mockMvc.perform(get("/api/transactions/" + txBId).header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        CreateTransactionRequest hijackTx = new CreateTransactionRequest();
        hijackTx.setDescription("Hijacked");
        hijackTx.setAmount(new BigDecimal("1.00"));
        hijackTx.setType("EXPENSE");
        hijackTx.setCategory("Shopping");
        hijackTx.setAccount("User A Salary");

        mockMvc.perform(put("/api/transactions/" + txBId)
                        .header("Authorization", userA.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(hijackTx)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/transactions/" + txBId).header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        // User A sees only User A's budget and cannot delete User B's budget (404 Not Found)
        mockMvc.perform(get("/api/budgets").header("Authorization", userA.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(budgetAId));

        mockMvc.perform(delete("/api/budgets/" + budgetBId).header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        // User A sees only User A's goal and cannot contribute to or delete User B's goal (404 Not Found)
        mockMvc.perform(get("/api/goals").header("Authorization", userA.token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(goalAId));

        ContributeGoalRequest contrib = new ContributeGoalRequest();
        contrib.setAmount(new BigDecimal("500.00"));

        mockMvc.perform(put("/api/goals/" + goalBId + "/contribute")
                        .header("Authorization", userA.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(contrib)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/goals/" + goalBId).header("Authorization", userA.token))
                .andExpect(status().isNotFound());

        // Own-user operations continue working
        mockMvc.perform(post("/api/accounts/" + accAId + "/sync").header("Authorization", userA.token))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/goals/" + goalAId + "/contribute")
                        .header("Authorization", userA.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(contrib)))
                .andExpect(status().isOk());

        // Invalid request data still returns 400 Bad Request
        CreateTransactionRequest invalidTx = new CreateTransactionRequest();
        invalidTx.setDescription("Invalid Type Tx");
        invalidTx.setAmount(new BigDecimal("100.00"));
        invalidTx.setType("INVALID_TYPE");
        invalidTx.setCategory("Food & Dining");
        invalidTx.setAccount("User A Salary");

        mockMvc.perform(post("/api/transactions")
                        .header("Authorization", userA.token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidTx)))
                .andExpect(status().isBadRequest());

        // Database verification: User B's records remain unchanged and owned by User B
        FinancialAccount dbAccB = accountRepository.findById(accBId).orElseThrow();
        assertThat(dbAccB.getUser().getId()).isEqualTo(userB.userId);
        assertThat(dbAccB.getBalance()).isEqualByComparingTo("85500.00");

        Transaction dbTxB = transactionRepository.findById(txBId).orElseThrow();
        assertThat(dbTxB.getUser().getId()).isEqualTo(userB.userId);
        assertThat(dbTxB.getDescription()).isEqualTo("User B Private Tx");
        assertThat(dbTxB.getAmount()).isEqualByComparingTo("4500.00");

        Budget dbBudgetB = budgetRepository.findById(budgetBId).orElseThrow();
        assertThat(dbBudgetB.getUser().getId()).isEqualTo(userB.userId);
        assertThat(dbBudgetB.getAllocatedAmount()).isEqualByComparingTo("25000.00");

        SavingsGoal dbGoalB = savingsGoalRepository.findById(goalBId).orElseThrow();
        assertThat(dbGoalB.getUser().getId()).isEqualTo(userB.userId);
        assertThat(dbGoalB.getCurrentAmount()).isEqualByComparingTo("50000.00");

        // Verify foreign key constraints exist in schema
        Integer fkCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE CONSTRAINT_TYPE = 'FOREIGN KEY'",
                Integer.class
        );
        assertThat(fkCount).isNotNull().isGreaterThanOrEqualTo(4);
    }

    @Test
    @DisplayName("D: Reject missing, invalid, and expired JWTs, and block USER from /api/admin/**")
    void authenticationAndAuthorizationChecks() throws Exception {
        // Missing JWT
        mockMvc.perform(get("/api/accounts"))
                .andExpect(status().isUnauthorized());

        // Invalid JWT
        mockMvc.perform(get("/api/accounts")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());

        // Expired JWT
        AuthSession user = registerUser("expUser");
        User dbUser = userRepository.findById(user.userId).orElseThrow();
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        String expiredToken = Jwts.builder()
                .subject(dbUser.getId())
                .claim("email", dbUser.getEmail())
                .claim("role", dbUser.getRole().name())
                .issuedAt(new Date(System.currentTimeMillis() - 120_000))
                .expiration(new Date(System.currentTimeMillis() - 60_000))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/accounts")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());

        // Normal USER blocked from admin endpoint
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", user.token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("E: Admin separation and existing V2 demo record ownership preserved")
    void adminSeparationAndDemoOwnershipPreserved() throws Exception {
        AuthSession normalUser = registerUser("sepUser");
        String userAccId = createAccount(normalUser.token, "Normal User Wallet", "SBI", "9999", "SAVINGS", "15000.00");

        User admin = userRepository.findById("adm_001").orElseThrow();
        assertThat(admin.getRole()).isEqualTo(Role.ADMIN);

        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        String adminToken = "Bearer " + Jwts.builder()
                .subject(admin.getId())
                .claim("email", admin.getEmail())
                .claim("role", admin.getRole().name())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(key)
                .compact();

        // Admin passes ROLE_ADMIN check on /api/admin/** (not 401/403)
        int adminStatus = mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", adminToken))
                .andReturn()
                .getResponse()
                .getStatus();
        assertThat(adminStatus).isNotIn(401, 403);

        // Admin's personal financial endpoints do NOT return normalUser's accounts
        MvcResult adminAccountsRes = mockMvc.perform(get("/api/accounts")
                        .header("Authorization", adminToken))
                .andExpect(status().isOk())
                .andReturn();
        List<String> adminAccountIds = objectMapper.readTree(adminAccountsRes.getResponse().getContentAsString())
                .findValuesAsText("id");
        assertThat(adminAccountIds).doesNotContain(userAccId);

        // Existing V2 demo records remain owned by usr_001 (not reassigned during tests)
        assertThat(accountRepository.findById("acc_01").orElseThrow().getUser().getId()).isEqualTo("usr_001");
        assertThat(transactionRepository.findById("tx_101").orElseThrow().getUser().getId()).isEqualTo("usr_001");
        assertThat(budgetRepository.findById("b_01").orElseThrow().getUser().getId()).isEqualTo("usr_001");
        assertThat(savingsGoalRepository.findById("g_01").orElseThrow().getUser().getId()).isEqualTo("usr_001");
    }

    private AuthSession registerUser(String prefix) throws Exception {
        String email = prefix + "_" + shortId() + "@iso.test";
        RegisterRequest req = new RegisterRequest(email, "Pass@" + shortId(), "User " + prefix, null);
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return new AuthSession(json.get("userId").asText(), "Bearer " + json.get("token").asText());
    }

    private String createAccount(String token, String name, String bank, String num, String type, String balance) throws Exception {
        CreateAccountRequest req = new CreateAccountRequest();
        req.setName(name);
        req.setBankName(bank);
        req.setAccountNumber(num);
        req.setAccountType(type);
        req.setBalance(new BigDecimal(balance));

        MvcResult res = mockMvc.perform(post("/api/accounts")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }

    private String createTransaction(String token, String desc, String amount, String type, String category, String account) throws Exception {
        CreateTransactionRequest req = new CreateTransactionRequest();
        req.setDescription(desc);
        req.setAmount(new BigDecimal(amount));
        req.setType(type);
        req.setCategory(category);
        req.setAccount(account);

        MvcResult res = mockMvc.perform(post("/api/transactions")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }

    private String createBudget(String token, String category, String allocated, String monthYear) throws Exception {
        CreateBudgetRequest req = new CreateBudgetRequest();
        req.setCategoryName(category);
        req.setAllocatedAmount(new BigDecimal(allocated));
        req.setMonthYear(monthYear);

        MvcResult res = mockMvc.perform(post("/api/budgets")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }

    private String createGoal(String token, String title, String target, String current) throws Exception {
        CreateGoalRequest req = new CreateGoalRequest();
        req.setTitle(title);
        req.setTargetAmount(new BigDecimal(target));
        req.setCurrentAmount(new BigDecimal(current));
        req.setDeadline("Dec 2027");
        req.setCategory("Savings");

        MvcResult res = mockMvc.perform(post("/api/goals")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText();
    }

    private String shortId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }

    private record AuthSession(String userId, String token) {}
}
