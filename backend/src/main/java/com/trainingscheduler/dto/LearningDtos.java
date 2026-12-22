package com.trainingscheduler.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class LearningDtos {
    private LearningDtos() {}

    public record EnrollRequest(@NotNull(message = "courseId is required") Long courseId) {}

    public record CourseRef(Long id, String title, String category, String level, String contentKey, int totalLessons) {}


    public record LessonRef(Long courseId, String courseTitle, String contentKey, String slug, String title, int week, int day) {}

    public record EnrollmentResponse(Long id, CourseRef course, int completedLessons, int totalLessons,
                                     int progress, LessonRef lastLesson, LessonRef nextLesson, Instant enrolledAt) {}

    public record ProgressResponse(Long courseId, int totalLessons, int completedLessons, int percent,
                                   List<String> readSlugs, LessonRef lastLesson) {}

    public record LessonState(String slug, boolean read, boolean bookmarked, String note) {}

    public record NoteRequest(@Size(max = 20000, message = "Note is too long") String content) {}

    public record BookmarkResponse(LessonRef lesson, Instant createdAt) {}

    public record DayCount(String date, String label, int count) {}

    public record Stats(int coursesStarted, long lessonsRead, long bookmarks, long notes, long certificates) {}

    public record CourseProgress(Long courseId, String title, String category, String contentKey, int completedLessons, int totalLessons,
                                 int percent, LessonRef nextLesson) {}

    public record SummaryResponse(int streak, List<DayCount> week, LessonRef lastLesson, Stats stats, List<CourseProgress> courses) {}
}
