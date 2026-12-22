package com.trainingscheduler.repository;

import com.trainingscheduler.entity.LessonNote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LessonNoteRepository extends JpaRepository<LessonNote, Long> {
    Optional<LessonNote> findByUserIdAndLessonId(Long userId, Long lessonId);
    long countByUserId(Long userId);
}
