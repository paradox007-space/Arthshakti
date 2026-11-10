package in.arthshakti.dto.report;

import java.math.BigDecimal;

public class CategorySummaryDto {
    private String category;
    private BigDecimal totalAmount;
    private double percentage;
    private int transactionCount;

    public CategorySummaryDto() {}

    public CategorySummaryDto(String category, BigDecimal totalAmount, double percentage, int transactionCount) {
        this.category = category;
        this.totalAmount = totalAmount;
        this.percentage = percentage;
        this.transactionCount = transactionCount;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }

    public int getTransactionCount() { return transactionCount; }
    public void setTransactionCount(int transactionCount) { this.transactionCount = transactionCount; }
}
