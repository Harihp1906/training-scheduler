package com.trainingscheduler.repository;

import com.trainingscheduler.entity.ProctorFlag;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProctorFlagRepository extends JpaRepository<ProctorFlag, Long> {
    List<ProctorFlag> findByAttemptIdOrderByOccurredAtAsc(Long attemptId);
    long countByAttemptId(Long attemptId);

    long countByAttemptIdAndTypeIn(Long attemptId, java.util.Collection<String> types);
}
