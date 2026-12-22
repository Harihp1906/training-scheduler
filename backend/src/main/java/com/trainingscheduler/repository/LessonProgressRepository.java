package com.trainingscheduler.repository;

import com.trainingscheduler.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    Optional<LessonProgress> findByUserIdAndLessonId(Long userId, Long lessonId);
    List<LessonProgress> findByUserIdAndLessonCourseId(Long userId, Long courseId);
    List<LessonProgress> findByUserId(Long userId);
    List<LessonProgress> findByUserIdAndReadAtAfter(Long userId, Instant after);
    long countByUserIdAndLessonCourseId(Long userId, Long courseId);
    long countByUserId(Long userId);
}
