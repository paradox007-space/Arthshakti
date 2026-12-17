package in.arthshakti.config;

import in.arthshakti.domain.*;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.repository.*;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SuppressWarnings("null")
class DataInitializerTest {

    private ApplicationContextRunner baseContextRunner() {
        return new ApplicationContextRunner()
                .withBean(UserRepository.class, () -> mock(UserRepository.class))
                .withBean(FinancialAccountRepository.class, () -> mock(FinancialAccountRepository.class))
                .withBean(BudgetRepository.class, () -> mock(BudgetRepository.class))
                .withBean(SavingsGoalRepository.class, () -> mock(SavingsGoalRepository.class))
                .withBean(TransactionRepository.class, () -> mock(TransactionRepository.class))
                .withBean(PasswordEncoder.class, () -> mock(PasswordEncoder.class))
                .withUserConfiguration(DataInitializer.class);
    }

    @Test
    void disabledWhenPropertyMissing() {
        baseContextRunner().run(context ->
                assertThat(context).doesNotHaveBean(DataInitializer.class)
        );
    }

    @Test
    void disabledWhenPropertyFalse() {
        baseContextRunner()
                .withPropertyValues("app.demo-data.enabled=false")
                .run(context ->
                        assertThat(context).doesNotHaveBean(DataInitializer.class)
                );
    }

    @Test
    void enabledOnlyWhenPropertyTrue() {
        baseContextRunner()
                .withPropertyValues("app.demo-data.enabled=true")
                .run(context ->
                        assertThat(context).hasSingleBean(DataInitializer.class)
                );
    }

    @Test
    void neverOverwritesExistingUserOrAdminPasswords() {
        UserRepository userRepo = mock(UserRepository.class);
        FinancialAccountRepository accountRepo = mock(FinancialAccountRepository.class);
        BudgetRepository budgetRepo = mock(BudgetRepository.class);
        SavingsGoalRepository goalRepo = mock(SavingsGoalRepository.class);
        TransactionRepository txRepo = mock(TransactionRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);

        User existingDemo = new User("usr_demo_001", "ujjwaldubey29aug@gmail.com", "existing-user-hash", "Existing User", Role.USER, null);
        User existingAdmin = new User("adm_001", "admin@arthshakti.in", "existing-admin-hash", "Existing Admin", Role.ADMIN, null);

        when(userRepo.findByEmail("ujjwaldubey29aug@gmail.com")).thenReturn(Optional.of(existingDemo));
        when(userRepo.findByEmail("admin@arthshakti.in")).thenReturn(Optional.of(existingAdmin));

        when(accountRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(budgetRepo.findByUserIdOrderByCategoryNameAsc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(goalRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(txRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());

        when(accountRepo.existsById(anyString())).thenReturn(true);
        when(budgetRepo.existsById(anyString())).thenReturn(true);
        when(goalRepo.existsById(anyString())).thenReturn(true);
        when(txRepo.existsById(anyString())).thenReturn(true);

        DataInitializer initializer = new DataInitializer(userRepo, accountRepo, budgetRepo, goalRepo, txRepo, encoder);
        initializer.run();

        assertThat(existingDemo.getPasswordHash()).isEqualTo("existing-user-hash");
        assertThat(existingAdmin.getPasswordHash()).isEqualTo("existing-admin-hash");
        verify(encoder, never()).encode(any());
        verify(userRepo, never()).save(any());
    }

    @Test
    void neverDuplicatesExistingAccountBudgetGoalOrTransactionIds() {
        UserRepository userRepo = mock(UserRepository.class);
        FinancialAccountRepository accountRepo = mock(FinancialAccountRepository.class);
        BudgetRepository budgetRepo = mock(BudgetRepository.class);
        SavingsGoalRepository goalRepo = mock(SavingsGoalRepository.class);
        TransactionRepository txRepo = mock(TransactionRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);

        User existingDemo = new User("usr_demo_001", "ujjwaldubey29aug@gmail.com", "existing-user-hash", "Existing User", Role.USER, null);
        User existingAdmin = new User("adm_001", "admin@arthshakti.in", "existing-admin-hash", "Existing Admin", Role.ADMIN, null);

        when(userRepo.findByEmail("ujjwaldubey29aug@gmail.com")).thenReturn(Optional.of(existingDemo));
        when(userRepo.findByEmail("admin@arthshakti.in")).thenReturn(Optional.of(existingAdmin));

        when(accountRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(budgetRepo.findByUserIdOrderByCategoryNameAsc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(goalRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(txRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());

        // Existing IDs already present in database
        when(accountRepo.existsById(anyString())).thenReturn(true);
        when(budgetRepo.existsById(anyString())).thenReturn(true);
        when(goalRepo.existsById(anyString())).thenReturn(true);
        when(txRepo.existsById(anyString())).thenReturn(true);

        DataInitializer initializer = new DataInitializer(userRepo, accountRepo, budgetRepo, goalRepo, txRepo, encoder);
        initializer.run();

        verify(accountRepo, never()).save(any());
        verify(budgetRepo, never()).save(any());
        verify(goalRepo, never()).save(any());
        verify(txRepo, never()).save(any());
    }

    @Test
    void partialDataDoesNotModifyOrReassignAnotherUsersExistingRecords() {
        UserRepository userRepo = mock(UserRepository.class);
        FinancialAccountRepository accountRepo = mock(FinancialAccountRepository.class);
        BudgetRepository budgetRepo = mock(BudgetRepository.class);
        SavingsGoalRepository goalRepo = mock(SavingsGoalRepository.class);
        TransactionRepository txRepo = mock(TransactionRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);

        User existingDemo = new User("usr_demo_001", "ujjwaldubey29aug@gmail.com", "existing-user-hash", "Existing User", Role.USER, null);
        User existingAdmin = new User("adm_001", "admin@arthshakti.in", "existing-admin-hash", "Existing Admin", Role.ADMIN, null);

        when(userRepo.findByEmail("ujjwaldubey29aug@gmail.com")).thenReturn(Optional.of(existingDemo));
        when(userRepo.findByEmail("admin@arthshakti.in")).thenReturn(Optional.of(existingAdmin));

        when(accountRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(budgetRepo.findByUserIdOrderByCategoryNameAsc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(goalRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());
        when(txRepo.findByUserIdOrderByCreatedAtDesc("usr_demo_001")).thenReturn(Collections.emptyList());

        // Simulate subset of IDs already owned by another user (e.g., usr_001)
        when(accountRepo.existsById("acc_hdfc_01")).thenReturn(true);
        when(budgetRepo.existsById("b_01")).thenReturn(true);
        when(goalRepo.existsById("g_01")).thenReturn(true);
        when(txRepo.existsById("tx_101")).thenReturn(true);

        DataInitializer initializer = new DataInitializer(userRepo, accountRepo, budgetRepo, goalRepo, txRepo, encoder);
        initializer.run();

        ArgumentCaptor<FinancialAccount> accountCaptor = ArgumentCaptor.forClass(FinancialAccount.class);
        verify(accountRepo, times(2)).save(accountCaptor.capture());
        assertThat(accountCaptor.getAllValues())
                .extracting(FinancialAccount::getId)
                .doesNotContain("acc_hdfc_01")
                .containsExactlyInAnyOrder("acc_icici_02", "acc_zerodha_03");
        assertThat(accountCaptor.getAllValues())
                .allSatisfy(a -> assertThat(a.getUser().getId()).isEqualTo("usr_demo_001"));

        ArgumentCaptor<Budget> budgetCaptor = ArgumentCaptor.forClass(Budget.class);
        verify(budgetRepo, times(4)).save(budgetCaptor.capture());
        assertThat(budgetCaptor.getAllValues())
                .extracting(Budget::getId)
                .doesNotContain("b_01");

        ArgumentCaptor<SavingsGoal> goalCaptor = ArgumentCaptor.forClass(SavingsGoal.class);
        verify(goalRepo, times(2)).save(goalCaptor.capture());
        assertThat(goalCaptor.getAllValues())
                .extracting(SavingsGoal::getId)
                .doesNotContain("g_01");

        ArgumentCaptor<Transaction> txCaptor = ArgumentCaptor.forClass(Transaction.class);
        verify(txRepo, times(6)).save(txCaptor.capture());
        assertThat(txCaptor.getAllValues())
                .extracting(Transaction::getId)
                .doesNotContain("tx_101");
    }

    @Test
    void avoidsPrimaryKeyCollisionAndAssignsExpectedRoles() {
        UserRepository userRepo = mock(UserRepository.class);
        FinancialAccountRepository accountRepo = mock(FinancialAccountRepository.class);
        BudgetRepository budgetRepo = mock(BudgetRepository.class);
        SavingsGoalRepository goalRepo = mock(SavingsGoalRepository.class);
        TransactionRepository txRepo = mock(TransactionRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);

        when(userRepo.findByEmail(anyString())).thenReturn(Optional.empty());
        when(userRepo.existsById("usr_001")).thenReturn(true);
        when(userRepo.existsById("usr_demo_001")).thenReturn(true);
        when(userRepo.existsById("adm_001")).thenReturn(true);
        when(encoder.encode(anyString())).thenReturn("encoded-pass");

        when(accountRepo.findByUserIdOrderByCreatedAtDesc(anyString())).thenReturn(Collections.emptyList());
        when(budgetRepo.findByUserIdOrderByCategoryNameAsc(anyString())).thenReturn(Collections.emptyList());
        when(goalRepo.findByUserIdOrderByCreatedAtDesc(anyString())).thenReturn(Collections.emptyList());
        when(txRepo.findByUserIdOrderByCreatedAtDesc(anyString())).thenReturn(Collections.emptyList());

        DataInitializer initializer = new DataInitializer(userRepo, accountRepo, budgetRepo, goalRepo, txRepo, encoder);
        initializer.run();

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepo, times(2)).save(userCaptor.capture());

        List<User> savedUsers = userCaptor.getAllValues();
        assertThat(savedUsers).hasSize(2);

        Set<String> forbiddenIds = Set.of("usr_001", "usr_demo_001", "adm_001");
        assertThat(savedUsers.get(0).getId()).isNotIn(forbiddenIds);
        assertThat(savedUsers.get(1).getId()).isNotIn(forbiddenIds);
        assertThat(savedUsers.get(0).getId()).isNotEqualTo(savedUsers.get(1).getId());

        User savedDemoUser = savedUsers.stream()
                .filter(u -> "ujjwaldubey29aug@gmail.com".equals(u.getEmail()))
                .findFirst()
                .orElseThrow();
        User savedAdminUser = savedUsers.stream()
                .filter(u -> "admin@arthshakti.in".equals(u.getEmail()))
                .findFirst()
                .orElseThrow();

        assertThat(savedDemoUser.getRole()).isEqualTo(Role.USER);
        assertThat(savedAdminUser.getRole()).isEqualTo(Role.ADMIN);
    }
}
