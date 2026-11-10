package in.arthshakti.dto.goal;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public class ContributeGoalRequest {

    @NotNull(message = "Contribution amount is required")
    @Positive(message = "Contribution amount must be strictly positive")
    private BigDecimal amount;

    public ContributeGoalRequest() {}

    public ContributeGoalRequest(BigDecimal amount) {
        this.amount = amount;
    }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}

