package in.arthshakti.dto.goal;

import java.math.BigDecimal;

public class SavingsGoalDto {
    private String id;
    private String title;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount;
    private double progressPct;
    private String deadline;
    private String category;

    public SavingsGoalDto() {}

    public SavingsGoalDto(String id, String title, BigDecimal targetAmount,
                          BigDecimal currentAmount, double progressPct,
                          String deadline, String category) {
        this.id = id;
        this.title = title;
        this.targetAmount = targetAmount;
        this.currentAmount = currentAmount;
        this.progressPct = progressPct;
        this.deadline = deadline;
        this.category = category;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public BigDecimal getTargetAmount() { return targetAmount; }
    public void setTargetAmount(BigDecimal targetAmount) { this.targetAmount = targetAmount; }

    public BigDecimal getCurrentAmount() { return currentAmount; }
    public void setCurrentAmount(BigDecimal currentAmount) { this.currentAmount = currentAmount; }

    public double getProgressPct() { return progressPct; }
    public void setProgressPct(double progressPct) { this.progressPct = progressPct; }

    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}

