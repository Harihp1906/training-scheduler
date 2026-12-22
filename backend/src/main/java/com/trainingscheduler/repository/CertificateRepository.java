package com.trainingscheduler.repository;

import com.trainingscheduler.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import com.trainingscheduler.entity.CertificateStatus;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByCodeIgnoreCase(String code);
    List<Certificate> findAllByOrderByRequestedAtDesc();
    List<Certificate> findByUserIdOrderByRequestedAtDesc(Long userId);
    java.util.Optional<Certificate> findFirstByUserIdAndCourseIdOrderByRequestedAtDesc(Long userId, Long courseId);
    List<Certificate> findByUserIdAndCourseIdAndStatusIn(Long userId, Long courseId, List<CertificateStatus> statuses);
    long countByStatus(CertificateStatus status);
    long countByUserIdAndStatus(Long userId, CertificateStatus status);
    long countByCourseIdAndStatus(Long courseId, CertificateStatus status);
    long countByCodeStartingWith(String prefix);
    List<Certificate> findByStatusOrderByRequestedAtDesc(CertificateStatus status);
}
