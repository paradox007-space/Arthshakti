package in.arthshakti.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CreateAccountRequest {

    @NotBlank(message = "Account nickname is required")
    private String name;

    @NotBlank(message = "Bank name is required")
    private String bankName;

    @NotBlank(message = "Account number or identifier is required")
    private String accountNumber;

    @NotBlank(message = "Account type is required (SAVINGS, CURRENT, SALARY, INVESTMENT, CREDIT_CARD)")
    private String accountType;

    @NotNull(message = "Initial balance is required")
    private BigDecimal balance;

    public CreateAccountRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }

    public String getAccountType() { return accountType; }
    public void setAccountType(String accountType) { this.accountType = accountType; }

    public BigDecimal getBalance() { return balance; }
    public void setBalance(BigDecimal balance) { this.balance = balance; }
}

