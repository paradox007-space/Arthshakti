package in.arthshakti.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
public class AuditLog {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(nullable = false, length = 100)
    private String actor;

    @Column(nullable = false)
    private String event;

    @Column(nullable = false, length = 20)
    private String severity = "INFO";

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public AuditLog() {}

    public AuditLog(String id, String userId, String actor, String event, String severity, String ipAddress) {
        this.id = id;
        this.userId = userId;
        this.actor = actor;
        this.event = event;
        this.severity = severity != null ? severity : "INFO";
        this.ipAddress = ipAddress;
        this.createdAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }

    public String getEvent() { return event; }
    public void setEvent(String event) { this.event = event; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
