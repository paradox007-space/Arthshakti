package in.arthshakti.service.transaction;

import in.arthshakti.domain.FinancialAccount;
import in.arthshakti.domain.Transaction;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.PaymentMethod;
import in.arthshakti.domain.enums.TransactionStatus;
import in.arthshakti.domain.enums.TransactionType;
import in.arthshakti.dto.transaction.CreateTransactionRequest;
import in.arthshakti.dto.transaction.TransactionDto;
import in.arthshakti.exception.ResourceNotFoundException;
import in.arthshakti.repository.FinancialAccountRepository;
import in.arthshakti.repository.TransactionRepository;
import in.arthshakti.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final FinancialAccountRepository accountRepository;
    private final UserRepository userRepository;
    private final DateTimeFormatter displayFormatter = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    public TransactionService(TransactionRepository transactionRepository,
                              FinancialAccountRepository accountRepository,
                              UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TransactionDto> getTransactions(String userId, String typeStr, String category,
                                                LocalDateTime startDate, LocalDateTime endDate,
                                                String search, Integer limit) {
        TransactionType type = null;
        if (typeStr != null && !typeStr.equalsIgnoreCase("ALL")) {
            try {
                type = TransactionType.valueOf(typeStr.toUpperCase());
            } catch (Exception ignored) {}
        }

        List<Transaction> list = transactionRepository.findFiltered(userId, startDate, endDate, category, type);

        if (search != null && !search.trim().isEmpty()) {
            String q = search.toLowerCase().trim();
            list = list.stream().filter(t ->
                    (t.getDescription() != null && t.getDescription().toLowerCase().contains(q)) ||
                    (t.getMerchant() != null && t.getMerchant().toLowerCase().contains(q)) ||
                    (t.getCategory() != null && t.getCategory().toLowerCase().contains(q)) ||
                    (t.getAccountName() != null && t.getAccountName().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        if (limit != null && limit > 0) {
            list = list.stream().limit(limit).collect(Collectors.toList());
        }

        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransactionDto getTransactionById(String id, String userId) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + id));
        return mapToDto(tx);
    }

    public TransactionDto createTransaction(String userId, CreateTransactionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        TransactionType type = TransactionType.valueOf(request.getType().toUpperCase());
        PaymentMethod method = PaymentMethod.UPI;
        if (request.getPaymentMethod() != null) {
            try {
                method = PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());
            } catch (Exception ignored) {}
        }

        String txId = "tx_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
        String requestAccountName = request.getAccount();
        String accountId = null;
        String finalAccountName = requestAccountName;

        // Associate with real account if matching name exists and update account balance
        List<FinancialAccount> userAccounts = accountRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Optional<FinancialAccount> matchedAccount = userAccounts.stream()
                .filter(a -> a.getName().equalsIgnoreCase(requestAccountName) || a.getBankName().equalsIgnoreCase(requestAccountName))
                .findFirst();

        if (matchedAccount.isPresent()) {
            FinancialAccount acc = matchedAccount.get();
            accountId = acc.getId();
            finalAccountName = acc.getName();

            // Adjust account balance
            if (type == TransactionType.EXPENSE) {
                acc.setBalance(acc.getBalance().subtract(request.getAmount()));
            } else if (type == TransactionType.INCOME) {
                acc.setBalance(acc.getBalance().add(request.getAmount()));
            }
            acc.setLastSynced("Just now");
            accountRepository.save(acc);
        }

        Transaction tx = new Transaction(
                txId,
                user,
                accountId,
                finalAccountName,
                request.getDescription(),
                request.getMerchant() != null ? request.getMerchant() : "",
                request.getAmount(),
                type,
                request.getCategory(),
                method,
                TransactionStatus.VERIFIED,
                false,
                request.getNotes()
        );

        Transaction saved = transactionRepository.save(tx);
        return mapToDto(saved);
    }

    public TransactionDto updateTransaction(String id, String userId, CreateTransactionRequest request) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + id));

        tx.setDescription(request.getDescription());
        if (request.getMerchant() != null) tx.setMerchant(request.getMerchant());
        tx.setAmount(request.getAmount());
        tx.setCategory(request.getCategory());

        if (request.getAccountId() != null && !request.getAccountId().isBlank()) {
            FinancialAccount ownedAccount = accountRepository.findByIdAndUserId(request.getAccountId(), userId)
                    .orElseThrow(() -> new AccessDeniedException("Account does not belong to authenticated user"));
            tx.setAccountId(ownedAccount.getId());
            tx.setAccountName(ownedAccount.getName());
        } else {
            tx.setAccountName(request.getAccount());
        }

        if (request.getNotes() != null) tx.setNotes(request.getNotes());
        if (request.getType() != null) {
            tx.setType(TransactionType.valueOf(request.getType().toUpperCase()));
        }
        if (request.getPaymentMethod() != null) {
            try {
                tx.setPaymentMethod(PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase()));
            } catch (Exception ignored) {}
        }

        Transaction saved = transactionRepository.save(tx);
        return mapToDto(saved);
    }

    public void deleteTransaction(String id, String userId) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + id));
        transactionRepository.delete(tx);
    }

    private TransactionDto mapToDto(Transaction t) {
        String formattedDate = t.getCreatedAt() != null ? t.getCreatedAt().format(displayFormatter) : "Just now";
        return new TransactionDto(
                t.getId(),
                formattedDate,
                t.getDescription(),
                t.getMerchant(),
                t.getAmount(),
                t.getType().name(),
                t.getCategory(),
                t.getAccountName(),
                t.getPaymentMethod().name(),
                t.getStatus().name(),
                t.isImported(),
                t.getNotes(),
                t.getCreatedAt()
        );
    }
}

