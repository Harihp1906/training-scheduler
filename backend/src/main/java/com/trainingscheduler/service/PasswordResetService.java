package com.trainingscheduler.service;

import com.trainingscheduler.entity.PasswordResetToken;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.PasswordResetTokenRepository;
import com.trainingscheduler.repository.UserRepository;
import com.trainingscheduler.security.LoginThrottle;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * "Forgot password": emails a one-time link that lets the user choose a new password.
 * The request always answers the same way, so it never reveals whether an email has an account.
 */
@Service
public class PasswordResetService {

    static final Duration LINK_LIFETIME = Duration.ofMinutes(30);
    static final Duration RESEND_GAP = Duration.ofMinutes(2);

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder passwordEncoder;
    private final ResetMailer mailer;
    private final LoginThrottle throttle;
    private final String frontendUrl;

    public PasswordResetService(UserRepository users, PasswordResetTokenRepository tokens, PasswordEncoder passwordEncoder,
                                ResetMailer mailer, LoginThrottle throttle,
                                @Value("${app.frontend-url}") String frontendUrl) {
        this.users = users;
        this.tokens = tokens;
        this.passwordEncoder = passwordEncoder;
        this.mailer = mailer;
        this.throttle = throttle;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Transactional
    public void requestReset(String email) {
        User user = users.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (user == null || user.getStatus() == UserStatus.BLOCKED) return;
        Instant now = Instant.now();
        // At most one email every two minutes per account, so the form can't be used to flood an inbox.
        boolean tooSoon = tokens.findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                .map(t -> now.isBefore(t.getCreatedAt().plus(RESEND_GAP))).orElse(false);
        if (tooSoon) return;

        tokens.deleteByUserId(user.getId());   // only the newest link works
        byte[] raw = new byte[32];
        RANDOM.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        PasswordResetToken t = new PasswordResetToken();
        t.setUser(user);
        t.setTokenHash(hash(token));
        t.setCreatedAt(now);
        t.setExpiresAt(now.plus(LINK_LIFETIME));
        tokens.save(t);

        try {
            mailer.send(user.getEmail(), user.getFullName(), frontendUrl + "/reset-password?token=" + token);
        } catch (RuntimeException e) {
            log.error("Could not send the password-reset email: {}", e.getMessage());
            throw new ApiException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE,
                    "We couldn't send the email right now. Please try again later.");
        }
    }

    @Transactional
    public void reset(String token, String newPassword) {
        PasswordResetToken t = tokens.findByTokenHash(hash(token == null ? "" : token.trim()))
                .filter(x -> x.getUsedAt() == null && Instant.now().isBefore(x.getExpiresAt()))
                .orElseThrow(() -> ApiException.badRequest("This reset link is invalid or has expired. Please ask for a new one."));
        User user = t.getUser();
        if (user.getStatus() == UserStatus.BLOCKED) {
            throw ApiException.forbidden("Your account has been blocked. Please contact the admin.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        t.setUsedAt(Instant.now());
        throttle.succeeded(user.getEmail());
    }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
