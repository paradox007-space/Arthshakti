package in.arthshakti.dto.account;

import java.math.BigDecimal;

public class AccountDto {
    private String id;
    private String name;
    private String bankName;
    private String accountNumberMasked;
    private String accountType;
    private BigDecimal balance;
    private String lastSynced;
    private String syncStatus;
    private boolean isMock;

    public AccountDto() {}

    public AccountDto(String id, String name, String bankName, String accountNumberMasked,
                      String accountType, BigDecimal balance, String lastSynced,
                      String syncStatus, boolean isMock) {
        this.id = id;
        this.name = name;
        this.bankName = bankName;
        this.accountNumberMasked = accountNumberMasked;
        this.accountType = accountType;
        this.balance = balance;
        this.lastSynced = lastSynced;
        this.syncStatus = syncStatus;
        this.isMock = isMock;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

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
}

