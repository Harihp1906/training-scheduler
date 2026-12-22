package com.trainingscheduler.controller;

import com.trainingscheduler.dto.AuthDtos.AuthResponse;
import com.trainingscheduler.dto.AuthDtos.ForgotPasswordRequest;
import com.trainingscheduler.dto.AuthDtos.ResetPasswordRequest;
import com.trainingscheduler.dto.AuthDtos.LoginRequest;
import com.trainingscheduler.dto.AuthDtos.MessageResponse;
import com.trainingscheduler.dto.AuthDtos.PasswordRequest;
import com.trainingscheduler.dto.AuthDtos.ProfileRequest;
import com.trainingscheduler.dto.AuthDtos.RegisterRequest;
import com.trainingscheduler.dto.AuthDtos.UserDto;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.AuthService;
import com.trainingscheduler.service.PasswordResetService;
import com.trainingscheduler.service.Mapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final CurrentUser currentUser;
    private final PasswordResetService resets;

    public AuthController(AuthService auth, CurrentUser currentUser, PasswordResetService resets) {
        this.resets = resets;
        this.auth = auth;
        this.currentUser = currentUser;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    /** Emails a one-time reset link. Always answers the same, whether or not the email has an account. */
    @PostMapping("/forgot-password")
    public MessageResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        resets.requestReset(req.email());
        return new MessageResponse("If that email has an account, we've sent a link to reset the password. Check your inbox and spam folder.");
    }

    @PostMapping("/reset-password")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        resets.reset(req.token(), req.newPassword());
        return new MessageResponse("Your password has been changed. You can sign in now.");
    }

    /** Swaps a still-valid sign-in for a fresh one, so active users are only signed out after a long gap. */
    @PostMapping("/refresh")
    public AuthResponse refresh() {
        return auth.refresh(currentUser.get());
    }

    @GetMapping("/me")
    public UserDto me() {
        return Mapper.user(currentUser.get());
    }

    @PutMapping("/me")
    public UserDto updateProfile(@Valid @RequestBody ProfileRequest req) {
        return auth.updateProfile(currentUser.get(), req.fullName());
    }

    @PutMapping("/password")
    public MessageResponse changePassword(@Valid @RequestBody PasswordRequest req) {
        auth.changePassword(currentUser.get(), req.currentPassword(), req.newPassword());
        return new MessageResponse("Password changed.");
    }
}
