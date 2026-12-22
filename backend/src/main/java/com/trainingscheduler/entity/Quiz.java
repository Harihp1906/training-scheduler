package com.trainingscheduler.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** A practice quiz for a course (separate from the proctored final exam). Seeded per course, editable by the admin. */
@Entity
@Table(name = "quizzes")
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id")
    private Course course;

    /** PRACTICE or FINAL_EXAM, as the admin page labels it. */
    @Column(name = "quiz_type", nullable = false, length = 20)
    private String type = "PRACTICE";

    @Column(nullable = false, length = 200)
    private String chapter;

    /** Time allowed for the whole quiz, in seconds. */
    private int timeLimitSeconds = 7200;

    private int passScorePercent = 70;

    /** ACTIVE or INACTIVE. */
    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<QuizQuestion> questions = new ArrayList<>();

    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getChapter() { return chapter; }
    public void setChapter(String chapter) { this.chapter = chapter; }
    public int getTimeLimitSeconds() { return timeLimitSeconds; }
    public void setTimeLimitSeconds(int timeLimitSeconds) { this.timeLimitSeconds = timeLimitSeconds; }
    public int getPassScorePercent() { return passScorePercent; }
    public void setPassScorePercent(int passScorePercent) { this.passScorePercent = passScorePercent; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<QuizQuestion> getQuestions() { return questions; }
    public Instant getCreatedAt() { return createdAt; }
}
