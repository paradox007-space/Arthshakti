package in.arthshakti.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "financial_accounts")
public class FinancialAccount {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "bank_name", nullable = false, length = 100)
    private String bankName;

    @Column(name = "account_number_masked", nullable = false, length = 30)
    private String accountNumberMasked;

    @Column(name = "account_type", nullable = false, length = 30)
    private String accountType;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @Column(name = "last_synced", length = 50)
    private String lastSynced;

    @Column(name = "sync_status", nullable = false, length = 20)
    private String syncStatus = "SYNCED";

    @Column(name = "is_mock", nullable = false)
    private boolean isMock = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public FinancialAccount() {}

    public FinancialAccount(String id, User user, String name, String bankName, String accountNumberMasked, String accountType, BigDecimal balance) {
        this(id, user, name, bankName, accountNumberMasked, accountType, balance, "SYNCED", true);
    }

    public FinancialAccount(String id, User user, String name, String bankName, String accountNumberMasked, String accountType, BigDecimal balance, String syncStatus, boolean isMock) {
        this.id = id;
        this.user = user;
        this.name = name;
        this.bankName = bankName;
        this.accountNumberMasked = accountNumberMasked;
        this.accountType = accountType;
        this.balance = balance != null ? balance : BigDecimal.ZERO;
        this.lastSynced = "Just now";
        this.syncStatus = syncStatus != null ? syncStatus : "SYNCED";
        this.isMock = isMock;
        this.createdAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }

    public String getAccountNumberMasked() { return accountNumberMasked; }
    public void setAccountNumberMasked(String accountNumberMasked) { this.accountNumberMasked = accountNumberMasked; }

    public String getAccountType() { return accountType; }
    public void setAccountType(String accountType) { this.accountType = accountType; }

    public BigDecimal getBalance() { return balance; }
    public void setBalance(BigDecimal balance) { this.balance = balance; }

    public String getLastSynced() { return lastSynced; }
    public void setLastSynced(String lastSynced) { this.lastSynced = lastSynced; }

    public String getSyncStatus() { return syncStatus; }
    public void setSyncStatus(String syncStatus) { this.syncStatus = syncStatus; }

    public boolean isMock() { return isMock; }
    public void setMock(boolean mock) { isMock = mock; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
