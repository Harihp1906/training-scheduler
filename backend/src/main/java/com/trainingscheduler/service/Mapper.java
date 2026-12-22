package com.trainingscheduler.service;

import com.trainingscheduler.dto.AuthDtos.UserDto;
import com.trainingscheduler.dto.CertificateDtos.CertificateResponse;
import com.trainingscheduler.dto.CertificateDtos.Flag;
import com.trainingscheduler.dto.CourseDtos.CourseResponse;
import com.trainingscheduler.dto.LearningDtos.CourseRef;
import com.trainingscheduler.dto.LearningDtos.LessonRef;
import com.trainingscheduler.entity.Certificate;
import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.Lesson;
import com.trainingscheduler.entity.ProctorFlag;
import com.trainingscheduler.entity.User;
import java.util.List;

/** Turns entities into response records. Kept in one place so every endpoint uses the same shapes. */
public final class Mapper {
    private Mapper() {}

    public static UserDto user(User u) {
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name().toLowerCase());
    }

    public static CourseResponse course(Course c, Long students) {
        return new CourseResponse(c.getId(), c.getTitle(), c.getCategory(), c.getLevel(), c.getDescription(),
                weeks(c.getDurationWeeks()), c.getDurationWeeks(), c.getTotalLessons(), c.getThumbnailUrl(),
                c.getContentKey(), c.isPublished(), students, null);
    }

    public static CourseRef courseRef(Course c) {
        return new CourseRef(c.getId(), c.getTitle(), c.getCategory(), c.getLevel(), c.getContentKey(), c.getTotalLessons());
    }

    public static LessonRef lesson(Lesson l) {
        if (l == null) return null;
        Course c = l.getCourse();
        return new LessonRef(c.getId(), c.getTitle(), c.getContentKey(), l.getSlug(), l.getTitle(), l.getWeekNumber(), l.getDayNumber());
    }

    public static String weeks(int n) {
        return n == 1 ? "1 week" : n + " weeks";
    }

    public static int percent(long part, long whole) {
        return whole <= 0 ? 0 : (int) Math.min(100, Math.round(part * 100.0 / whole));
    }

    /** Grades match the frontend: A 90+, B 80+, C 70+, otherwise F. */
    public static String grade(int score) {
        return score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : "F";
    }

    public static CertificateResponse certificate(Certificate c, List<ProctorFlag> flags, boolean includeFlags) {
        List<Flag> flagDtos = includeFlags
                ? flags.stream().map(f -> new Flag(f.getType(), f.getLabel(), f.getExamTime(), f.getOccurredAt())).toList()
                : null;
        return new CertificateResponse(c.getId(), c.getCode(), c.getStatus().name(), c.getUser().getId(),
                c.getUser().getFullName(), c.getUser().getEmail(), c.getCourse().getId(), c.getCourse().getTitle(),
                c.getScore(), c.getGrade(), c.getRequestedAt(), c.getIssuedAt(), c.getReviewedAt(),
                flags.size(), flagDtos);
    }
}
