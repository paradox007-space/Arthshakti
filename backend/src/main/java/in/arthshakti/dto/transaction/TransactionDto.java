package in.arthshakti.dto.transaction;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionDto {
    private String id;
    private String date;
    private String description;
    private String merchant;
    private BigDecimal amount;
    private String type;
    private String category;
    private String account;
    private String paymentMethod;
    private String status;
    private boolean isImported;
    private String notes;
    private LocalDateTime createdAt;

    public TransactionDto() {}

    public TransactionDto(String id, String date, String description, String merchant, BigDecimal amount,
                          String type, String category, String account, String paymentMethod, String status,
                          boolean isImported, String notes, LocalDateTime createdAt) {
        this.id = id;
        this.date = date;
        this.description = description;
        this.merchant = merchant;
        this.amount = amount;
        this.type = type;
        this.category = category;
        this.account = account;
        this.paymentMethod = paymentMethod;
        this.status = status;
        this.isImported = isImported;
        this.notes = notes;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getMerchant() { return merchant; }
    public void setMerchant(String merchant) { this.merchant = merchant; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getAccount() { return account; }
    public void setAccount(String account) { this.account = account; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isImported() { return isImported; }
    public void setImported(boolean imported) { isImported = imported; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

