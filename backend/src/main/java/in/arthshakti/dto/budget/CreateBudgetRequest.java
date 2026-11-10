package in.arthshakti.dto.budget;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public class CreateBudgetRequest {

    @NotBlank(message = "Category name is required")
    private String categoryName;

    @NotNull(message = "Allocated amount is required")
    @Positive(message = "Allocated amount must be strictly positive")
    private BigDecimal allocatedAmount;

    private String monthYear;

    public CreateBudgetRequest() {}

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public BigDecimal getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(BigDecimal allocatedAmount) { this.allocatedAmount = allocatedAmount; }

    public String getMonthYear() { return monthYear; }
    public void setMonthYear(String monthYear) { this.monthYear = monthYear; }
}

