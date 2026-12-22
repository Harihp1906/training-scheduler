package com.trainingscheduler.repository;

import com.trainingscheduler.entity.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {
    List<ExamQuestion> findByCourseId(Long courseId);
    long countByCourseId(Long courseId);
    void deleteByCourseId(Long courseId);
}
