package com.trainingscheduler.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.List;

public final class CertificateDtos {
    private CertificateDtos() {}

    public record Flag(String type, String label, String examTime, Instant occurredAt) {}

    /** flags is only included for admins. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record CertificateResponse(Long id, String code, String status, Long userId, String studentName,
                                      String studentEmail, Long courseId, String courseTitle, int score, String grade,
                                      Instant requestedAt, Instant issuedAt, Instant reviewedAt, Integer flagCount,
                                      List<Flag> flags) {}

    /** What anyone with the code can see: no email, no flags. */
    public record VerifyResponse(String code, String status, String studentName, String courseTitle, String grade, Instant issuedAt) {}
}
