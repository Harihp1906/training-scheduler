package com.trainingscheduler.repository;

import com.trainingscheduler.entity.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import com.trainingscheduler.entity.AttemptStatus;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {
    long countByUserIdAndCourseIdAndStatus(Long userId, Long courseId, AttemptStatus status);
    Optional<ExamAttempt> findFirstByUserIdAndCourseIdAndStatusOrderByStartedAtDesc(Long userId, Long courseId, AttemptStatus status);
    List<ExamAttempt> findByCourseIdAndStatus(Long courseId, AttemptStatus status);
    long countByStatus(AttemptStatus status);
    long countByUserIdAndCourseId(Long userId, Long courseId);
    long countByCourseIdAndStatusAndPassedTrue(Long courseId, AttemptStatus status);
    long countByCourseIdAndStatus(Long courseId, AttemptStatus status);
}
