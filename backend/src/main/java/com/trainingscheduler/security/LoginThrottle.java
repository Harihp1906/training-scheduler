package com.trainingscheduler.security;

import com.trainingscheduler.exception.ApiException;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * Stops password guessing: after too many wrong passwords for one email, sign-in for that email
 * pauses for a few minutes. Kept in memory, so a restart clears it, which is fine for one server.
 */
@Component
public class LoginThrottle {

    private record Failures(int count, Instant firstAt, Instant lockedUntil) {}

    private final Map<String, Failures> failures = new ConcurrentHashMap<>();
    private final int maxFailures;
    private final Duration lockFor;
    private final Duration window = Duration.ofMinutes(15);

    public LoginThrottle(@Value("${app.auth.max-failed-logins:5}") int maxFailures,
                         @Value("${app.auth.lock-minutes:5}") long lockMinutes) {
        this.maxFailures = maxFailures;
        this.lockFor = Duration.ofMinutes(lockMinutes);
    }

    /** Throws 429 while the email is locked. Call before checking the password. */
    public void check(String email) {
        Failures f = failures.get(key(email));
        if (f == null || f.lockedUntil() == null) return;
        Instant now = Instant.now();
        if (now.isBefore(f.lockedUntil())) {
            long minutes = Math.max(1, (Duration.between(now, f.lockedUntil()).toSeconds() + 59) / 60);
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many wrong passwords. Please wait " + minutes + " minute" + (minutes == 1 ? "" : "s") + " and try again.");
        }
        failures.remove(key(email));
    }

    public void failed(String email) {
        Instant now = Instant.now();
        failures.compute(key(email), (k, f) -> {
            if (f == null || now.isAfter(f.firstAt().plus(window))) f = new Failures(0, now, null);
            int count = f.count() + 1;
            return new Failures(count, f.firstAt(), count >= maxFailures ? now.plus(lockFor) : null);
        });
        // Keep the map small: drop entries that can no longer matter.
        if (failures.size() > 10_000) {
            failures.entrySet().removeIf(e -> now.isAfter(e.getValue().firstAt().plus(window).plus(lockFor)));
        }
    }

    public void succeeded(String email) {
        failures.remove(key(email));
    }

    private static String key(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
