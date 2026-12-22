package com.trainingscheduler.repository;

import com.trainingscheduler.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    long countByQuizId(Long quizId);
    void deleteByQuizId(Long quizId);
}
