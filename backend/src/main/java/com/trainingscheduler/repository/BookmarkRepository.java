package com.trainingscheduler.repository;

import com.trainingscheduler.entity.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    Optional<Bookmark> findByUserIdAndLessonId(Long userId, Long lessonId);
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserId(Long userId);
}
