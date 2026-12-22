package com.trainingscheduler.repository;

import com.trainingscheduler.entity.ContactMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    List<ContactMessage> findAllByOrderByCreatedAtDesc();

    @Query("select count(m) from ContactMessage m where m.handled is null or m.handled = false")
    long countNew();
}
