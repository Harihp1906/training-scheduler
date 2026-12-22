package com.trainingscheduler.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "proctor_flags")
public class ProctorFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id")
    private ExamAttempt attempt;

    /** Machine name, e.g. "headset", "phone", "tab". */
    @Column(name = "flag_type", nullable = false, length = 40)
    private String type;

    @Column(nullable = false, length = 160)
    private String label;

    /** Time into the exam, "mm:ss". */
    @Column(length = 10)
    private String examTime;

    @Column(nullable = false)
    private Instant occurredAt;

    public Long getId() { return id; }
    public ExamAttempt getAttempt() { return attempt; }
    public void setAttempt(ExamAttempt attempt) { this.attempt = attempt; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getExamTime() { return examTime; }
    public void setExamTime(String examTime) { this.examTime = examTime; }
    public Instant getOccurredAt() { return occurredAt; }
    public void setOccurredAt(Instant occurredAt) { this.occurredAt = occurredAt; }
}
