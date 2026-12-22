package com.trainingscheduler.service;

import com.trainingscheduler.dto.AuthDtos.AuthResponse;
import com.trainingscheduler.dto.AuthDtos.LoginRequest;
import com.trainingscheduler.dto.AuthDtos.RegisterRequest;
import com.trainingscheduler.dto.AuthDtos.UserDto;
import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.UserRepository;
import com.trainingscheduler.security.JwtService;
import com.trainingscheduler.security.LoginThrottle;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginThrottle throttle;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService,
                       LoginThrottle throttle) {
        this.throttle = throttle;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /** New accounts are always students. Admins are created by the seeder or in the database. */
    @Transactional
    public UserDto register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.STUDENT);
        user.setStatus(UserStatus.ACTIVE);
        return Mapper.user(users.save(user));
    }

    @Transactional
    public UserDto updateProfile(User user, String fullName) {
        User u = users.findById(user.getId()).orElseThrow();
        u.setFullName(fullName.trim());
        return Mapper.user(u);
    }

    @Transactional
    public void changePassword(User user, String currentPassword, String newPassword) {
        User u = users.findById(user.getId()).orElseThrow();
        if (!passwordEncoder.matches(currentPassword, u.getPasswordHash())) {
            throw ApiException.badRequest("Your current password is not correct.");
        }
        u.setPasswordHash(passwordEncoder.encode(newPassword));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        throttle.check(req.email());
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElse(null);
        if (user == null) {
            throttle.failed(req.email());
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        throttle.succeeded(req.email());
        if (user.getStatus() == UserStatus.BLOCKED) {
            throw ApiException.forbidden("Your account has been blocked. Please contact the admin.");
        }
        return new AuthResponse(jwtService.issue(user), Mapper.user(user));
    }

    public AuthResponse refresh(User user) {
        if (user.getStatus() == UserStatus.BLOCKED) {
            throw ApiException.forbidden("Your account has been blocked. Please contact the admin.");
        }
        return new AuthResponse(jwtService.issue(user), Mapper.user(user));
    }
}
