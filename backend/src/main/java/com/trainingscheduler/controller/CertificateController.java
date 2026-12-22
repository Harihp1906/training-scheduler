package com.trainingscheduler.controller;

import com.trainingscheduler.dto.CertificateDtos.CertificateResponse;
import com.trainingscheduler.dto.CertificateDtos.VerifyResponse;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.CertificateService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    private final CertificateService certificates;
    private final CurrentUser currentUser;

    public CertificateController(CertificateService certificates, CurrentUser currentUser) {
        this.certificates = certificates;
        this.currentUser = currentUser;
    }

    @GetMapping("/me")
    public List<CertificateResponse> mine() {
        return certificates.mine(currentUser.get());
    }

    /** Public: anyone can check that a certificate code is genuine. */
    @GetMapping("/verify/{code}")
    public VerifyResponse verify(@PathVariable String code) {
        return certificates.verify(code);
    }

    @GetMapping("/{idOrCode}")
    public CertificateResponse get(@PathVariable String idOrCode) {
        return certificates.get(currentUser.get(), idOrCode);
    }
}
