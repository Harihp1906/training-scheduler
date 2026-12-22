package com.trainingscheduler.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150) String email,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Password is required") String password) {}

    /** role is lower case ("student" or "admin"), as the frontend expects. */
    public record UserDto(Long id, String fullName, String email, String role) {}

    public record AuthResponse(String token, UserDto user) {}

    public record MessageResponse(String message) {}

    public record ProfileRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName) {}

    public record ForgotPasswordRequest(
            @NotBlank(message = "Enter your email") @Email(message = "Enter a valid email address") String email) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "This reset link is incomplete") String token,
            @NotBlank(message = "Enter a new password") @Size(min = 6, max = 100, message = "New password must be at least 6 characters") String newPassword) {}

    public record PasswordRequest(
            @NotBlank(message = "Enter your current password") String currentPassword,
            @NotBlank(message = "Enter a new password") @Size(min = 6, max = 100, message = "New password must be at least 6 characters") String newPassword) {}
}
