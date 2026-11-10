package in.arthshakti.dto.ai;

import java.util.ArrayList;
import java.util.List;

public class DataCardDto {
    private String title;
    private List<MetricDto> metrics = new ArrayList<>();

    public DataCardDto() {}

    public DataCardDto(String title, List<MetricDto> metrics) {
        this.title = title;
        this.metrics = metrics != null ? metrics : new ArrayList<>();
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public List<MetricDto> getMetrics() { return metrics; }
    public void setMetrics(List<MetricDto> metrics) { this.metrics = metrics; }
}
