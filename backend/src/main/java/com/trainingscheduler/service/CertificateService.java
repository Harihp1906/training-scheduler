package com.trainingscheduler.service;

import com.trainingscheduler.dto.CertificateDtos.CertificateResponse;
import com.trainingscheduler.dto.CertificateDtos.VerifyResponse;
import com.trainingscheduler.entity.Certificate;
import com.trainingscheduler.entity.CertificateStatus;
import com.trainingscheduler.entity.ProctorFlag;
import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.CertificateRepository;
import com.trainingscheduler.repository.ProctorFlagRepository;
import java.time.Instant;
import java.time.Year;
import java.time.ZoneId;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CertificateService {

    private final CertificateRepository certificates;
    private final ProctorFlagRepository flags;
    private final ZoneId zone;

    public CertificateService(CertificateRepository certificates, ProctorFlagRepository flags,
                              @Value("${app.time-zone}") String timeZone) {
        this.certificates = certificates;
        this.flags = flags;
        this.zone = ZoneId.of(timeZone);
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> mine(User user) {
        return certificates.findByUserIdOrderByRequestedAtDesc(user.getId()).stream().map(c -> view(c, false)).toList();
    }

    /** By numeric id or by certificate code. Students only see their own; admins see all with proctor flags. */
    @Transactional(readOnly = true)
    public CertificateResponse get(User user, String idOrCode) {
        Certificate c = idOrCode.chars().allMatch(Character::isDigit)
                ? certificates.findById(Long.valueOf(idOrCode)).orElse(null)
                : certificates.findByCodeIgnoreCase(idOrCode).orElse(null);
        boolean admin = user.getRole() == Role.ADMIN;
        if (c == null || (!admin && !c.getUser().getId().equals(user.getId()))) {
            throw ApiException.notFound("Certificate not found.");
        }
        return view(c, admin);
    }

    /** Public check: only issued (or revoked) certificates, and no personal details beyond the name. */
    @Transactional(readOnly = true)
    public VerifyResponse verify(String code) {
        Certificate c = certificates.findByCodeIgnoreCase(code.trim())
                .filter(x -> x.getStatus() == CertificateStatus.VALID || x.getStatus() == CertificateStatus.REVOKED)
                .orElseThrow(() -> ApiException.notFound("No certificate found with this code."));
        return new VerifyResponse(c.getCode(), c.getStatus().name(), c.getUser().getFullName(), c.getCourse().getTitle(),
                c.getGrade(), c.getIssuedAt());
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> adminList(String status) {
        List<Certificate> list = status == null || status.isBlank()
                ? certificates.findAllByOrderByRequestedAtDesc()
                : certificates.findByStatusOrderByRequestedAtDesc(parse(status));
        return list.stream().map(c -> view(c, true)).toList();
    }

    @Transactional
    public CertificateResponse approve(User admin, Long id) {
        Certificate c = find(id);
        if (c.getStatus() != CertificateStatus.PENDING) throw ApiException.conflict("Only pending requests can be approved.");
        c.setStatus(CertificateStatus.VALID);
        c.setCode(nextCode());
        Instant now = Instant.now();
        c.setIssuedAt(now);
        c.setReviewedAt(now);
        c.setReviewedBy(admin);
        return view(c, true);
    }

    /** Rejecting frees the student to use any attempts they have left. */
    @Transactional
    public CertificateResponse reject(User admin, Long id) {
        Certificate c = find(id);
        if (c.getStatus() != CertificateStatus.PENDING) throw ApiException.conflict("Only pending requests can be rejected.");
        c.setStatus(CertificateStatus.REJECTED);
        c.setReviewedAt(Instant.now());
        c.setReviewedBy(admin);
        return view(c, true);
    }

    @Transactional
    public CertificateResponse revoke(User admin, Long id) {
        Certificate c = find(id);
        if (c.getStatus() != CertificateStatus.VALID) throw ApiException.conflict("Only issued certificates can be revoked.");
        c.setStatus(CertificateStatus.REVOKED);
        c.setReviewedAt(Instant.now());
        c.setReviewedBy(admin);
        return view(c, true);
    }

    /**
     * Undoes a revoke: the same certificate, code and score become valid again. Refused when the student
     * already holds another issued or pending certificate for the course, so nobody ends up with two.
     */
    @Transactional
    public CertificateResponse restore(User admin, Long id) {
        Certificate c = find(id);
        if (c.getStatus() != CertificateStatus.REVOKED) throw ApiException.conflict("Only revoked certificates can be restored.");
        refuseIfAnother(c);
        c.setStatus(CertificateStatus.VALID);
        c.setReviewedAt(Instant.now());
        c.setReviewedBy(admin);
        return view(c, true);
    }

    /** Undoes a rejection: the request goes back to "waiting for verification" so the admin can decide again. */
    @Transactional
    public CertificateResponse reopen(User admin, Long id) {
        Certificate c = find(id);
        if (c.getStatus() != CertificateStatus.REJECTED) throw ApiException.conflict("Only rejected requests can be reopened.");
        refuseIfAnother(c);
        c.setStatus(CertificateStatus.PENDING);
        c.setReviewedAt(null);
        c.setReviewedBy(null);
        return view(c, true);
    }

    /** A student holds at most one issued or pending certificate per course. */
    private void refuseIfAnother(Certificate c) {
        boolean another = certificates.findByUserIdAndCourseIdAndStatusIn(c.getUser().getId(), c.getCourse().getId(),
                        List.of(CertificateStatus.VALID, CertificateStatus.PENDING)).stream()
                .anyMatch(x -> !x.getId().equals(c.getId()));
        if (another) {
            throw ApiException.conflict("This student already has another issued or pending certificate for this course. "
                    + "Reject or revoke that one first.");
        }
    }

    /** TS-2026-0001, TS-2026-0002, ... numbered per year. */
    private String nextCode() {
        String prefix = "TS-" + Year.now(zone).getValue() + "-";
        long n = certificates.countByCodeStartingWith(prefix) + 1;
        String code;
        do {
            code = prefix + String.format("%04d", n++);
        } while (certificates.findByCodeIgnoreCase(code).isPresent());
        return code;
    }

    private CertificateResponse view(Certificate c, boolean includeFlags) {
        List<ProctorFlag> list = c.getAttempt() == null ? List.of() : flags.findByAttemptIdOrderByOccurredAtAsc(c.getAttempt().getId());
        return Mapper.certificate(c, list, includeFlags);
    }

    private Certificate find(Long id) {
        return certificates.findById(id).orElseThrow(() -> ApiException.notFound("Certificate not found."));
    }

    private static CertificateStatus parse(String s) {
        try {
            return CertificateStatus.valueOf(s.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Unknown status: " + s);
        }
    }
}
