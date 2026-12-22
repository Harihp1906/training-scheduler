package com.trainingscheduler.repository;

import com.trainingscheduler.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByPublishedTrueOrderByIdAsc();
    List<Course> findAllByOrderByIdAsc();
}
