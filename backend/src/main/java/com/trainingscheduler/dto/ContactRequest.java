package com.trainingscheduler.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Name is required") @Size(max = 100) String name,
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150) String email,
        @Size(max = 200) String subject,
        @NotBlank(message = "Message is required") @Size(max = 4000, message = "Message is too long (4000 characters at most)") String message) {}
