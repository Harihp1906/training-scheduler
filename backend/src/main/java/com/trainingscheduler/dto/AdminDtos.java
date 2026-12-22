package com.trainingscheduler.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class AdminDtos {
    private AdminDtos() {}

    public record StatsResponse(long totalStudents, long totalCourses, long certificatesIssued, long activeExams, long pendingCertificates,
                                long newMessages) {}

    /** status is "Active" or "Blocked", as the admin pages show it. */
    public record StudentRow(Long id, String name, String email, int courses, int progress, long certificates, String status) {}

    public record RecentStudent(Long id, String name, String email, String course, int progress, String status) {}

    public record StatusRequest(@NotBlank(message = "status is required") String status) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Enter a new password") @Size(min = 6, max = 100, message = "The new password must be at least 6 characters") String newPassword) {}

    public record TopCourse(String title, long students, int completionRate) {}

    public record ExamStat(String course, long totalAttempts, long passed, long failed, int passRate) {}

    public record ReportResponse(long totalStudents, long coursesCompleted, long certificatesIssued,
                                 List<TopCourse> topCourses, List<ExamStat> examStats) {}

    /** A Contact form message, as the admin's Messages page shows it. */
    public record ContactMessageView(Long id, String name, String email, String subject, String message,
                                     Instant createdAt, boolean handled) {}

    public record HandledRequest(boolean handled) {}

    /** One student who joined a course. status is the account's: Active or Blocked. certificate is VALID, PENDING, REJECTED, REVOKED or null. */
    public record CourseStudent(Long userId, String name, String email, Instant enrolledAt, Instant lastVisitedAt,
                                int progress, String status, String certificate) {}

    /** A course and everyone enrolled in it, newest first. */
    public record CourseStudents(Long courseId, String title, List<CourseStudent> students) {}
}
