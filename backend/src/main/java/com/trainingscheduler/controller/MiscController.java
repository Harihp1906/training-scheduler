package com.trainingscheduler.controller;

import com.trainingscheduler.dto.AuthDtos.MessageResponse;
import com.trainingscheduler.dto.ContactRequest;
import com.trainingscheduler.service.ContactService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MiscController {

    private final ContactService contact;

    public MiscController(ContactService contact) {
        this.contact = contact;
    }

    /** For uptime checks (Render, Docker health checks). */
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @PostMapping("/contact")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse contact(@Valid @RequestBody ContactRequest req) {
        contact.save(req);
        return new MessageResponse("Thanks for reaching out! We'll get back to you soon.");
    }
}
