package com.trainingscheduler.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class ExamDtos {
    private ExamDtos() {}

    /**
     * reason is null when the student may start, otherwise one of:
     * enroll, certified, pending, lessons, attempts (the same words the frontend uses).
     */
    public record Eligibility(boolean eligible, String reason, int lessonsRead, int totalLessons, long attemptsUsed,
                              long attemptsLeft, int maxAttempts, int questionCount, int timeLimitMinutes,
                              int passPercent, Long inProgressAttemptId, CertificateDtos.CertificateResponse certificate,
                              int maxWarnings) {}

    public record PaperQuestion(Long id, String text, List<String> options) {}

    public record ExamPaper(Long attemptId, Long courseId, String courseTitle, Instant startedAt, Instant expiresAt,
                            int timeLimitMinutes, int passPercent, List<PaperQuestion> questions,
                            long warnings, int maxWarnings) {}

    /** Answer to each proctoring flag: how many counted warnings so far, and whether the exam has been ended. */
    public record FlagResult(long warnings, int maxWarnings, boolean counted, boolean terminated, long attemptsLeft) {}

    public record FlagRequest(@NotBlank @Size(max = 40) String type, @Size(max = 200) String label, @Size(max = 20) String examTime) {}

    /** answers maps question id to the index of the option as it was shown to the student. */
    public record SubmitRequest(Map<Long, Integer> answers) {}

    public record ExamResult(Long attemptId, int score, int correct, int total, boolean passed, int passPercent,
                             long attemptsLeft, String certificateStatus, boolean late) {}
}
