package com.trainingscheduler.repository;

import com.trainingscheduler.entity.Quiz;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findAllByOrderByIdAsc();
    List<Quiz> findByCourseIdAndStatusOrderByIdAsc(Long courseId, String status);
    void deleteByCourseId(Long courseId);
}
