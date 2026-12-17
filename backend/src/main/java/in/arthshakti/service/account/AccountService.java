package in.arthshakti.service.account;

import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.domain.User;
import in.arthshakti.dto.account.AccountDto;
import in.arthshakti.dto.account.CreateAccountRequest;
import in.arthshakti.exception.ResourceNotFoundException;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class AccountService {

    private final FinancialAccountRepository accountRepository;
    private final UserRepository userRepository;

    public AccountService(FinancialAccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AccountDto> getAccounts(String userId) {
        List<FinancialAccount> list = accountRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public AccountDto createAccount(String userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        String accId = "acc_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String masked = maskAccountNumber(request.getAccountNumber());

        FinancialAccount account = new FinancialAccount(
                accId,
                user,
                request.getName(),
                request.getBankName(),
                masked,
                request.getAccountType().toUpperCase(),
                request.getBalance()
        );

        FinancialAccount saved = accountRepository.save(account);
        return mapToDto(saved);
    }

    public AccountDto syncAccount(String id, String userId) {
        FinancialAccount account = accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + id));

        account.setLastSynced("Just now");
        account.setSyncStatus("SYNCED");
        FinancialAccount saved = accountRepository.save(account);
        return mapToDto(saved);
    }

    public void deleteAccount(String id, String userId) {
        FinancialAccount account = accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + id));
        accountRepository.delete(account);
    }

    private String maskAccountNumber(String raw) {
        if (raw == null || raw.length() < 4) return "•••• 0000";
        String digits = raw.replaceAll("\\D", "");
        if (digits.length() < 4) return "•••• " + raw;
        return "•••• " + digits.substring(digits.length() - 4);
    }

    private AccountDto mapToDto(FinancialAccount a) {
        return new AccountDto(
                a.getId(),
                a.getName(),
                a.getBankName(),
                a.getAccountNumberMasked(),
                a.getAccountType(),
                a.getBalance(),
                a.getLastSynced() != null ? a.getLastSynced() : "Just now",
                a.getSyncStatus(),
                a.isMock()
        );
    }
}

