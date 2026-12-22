package com.trainingscheduler.config;

import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * There are no public demo logins. The one admin account comes from ADMIN_EMAIL and ADMIN_PASSWORD
 * (set in application-local.properties or the host's environment, never committed):
 * <ul>
 *   <li>The old demo student (student@demo.com) and everything it created is deleted.</li>
 *   <li>The old demo admin (admin@demo.com) becomes the real admin: same account, new email and password,
 *       so certificates it already reviewed keep their reviewer.</li>
 *   <li>The password in the settings is the admin's password: change it there and restart to change it.</li>
 * </ul>
 */
@Component
@Order(2)
public class AdminAccountSetup implements ApplicationRunner {

    static final String OLD_DEMO_ADMIN = "admin@demo.com";
    static final String OLD_DEMO_STUDENT = "student@demo.com";

    private static final Logger log = LoggerFactory.getLogger(AdminAccountSetup.class);

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbc;
    private final String email;
    private final String password;
    private final String name;

    public AdminAccountSetup(UserRepository users, PasswordEncoder passwordEncoder, JdbcTemplate jdbc,
                             @Value("${app.admin.email:}") String email,
                             @Value("${app.admin.password:}") String password,
                             @Value("${app.admin.name:Administrator}") String name) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jdbc = jdbc;
        this.email = email == null ? "" : email.trim().toLowerCase();
        this.password = password == null ? "" : password;
        this.name = name == null || name.isBlank() ? "Administrator" : name.trim();
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        removeDemoStudent();

        if (email.isEmpty() || password.isEmpty()) {
            log.warn("ADMIN_EMAIL and ADMIN_PASSWORD are not set, so no admin account was set up. "
                    + "Add them to application-local.properties (or the host's environment) and restart.");
            return;
        }
        if (!email.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) {
            throw new IllegalStateException("ADMIN_EMAIL is not a valid email address.");
        }
        if (password.length() < 8) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 8 characters long.");
        }

        User admin = users.findByEmailIgnoreCase(email)
                .or(() -> users.findByEmailIgnoreCase(OLD_DEMO_ADMIN))
                .orElseGet(User::new);
        boolean created = admin.getId() == null;
        boolean converted = !created && OLD_DEMO_ADMIN.equalsIgnoreCase(admin.getEmail());

        admin.setEmail(email);
        if (created || converted) admin.setFullName(name);
        admin.setRole(Role.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);
        if (admin.getPasswordHash() == null || !passwordEncoder.matches(password, admin.getPasswordHash())) {
            admin.setPasswordHash(passwordEncoder.encode(password));
        }
        users.saveAndFlush(admin);

        // If the real admin already existed separately, retire the public demo admin.
        users.findByEmailIgnoreCase(OLD_DEMO_ADMIN).filter(old -> !old.getId().equals(admin.getId())).ifPresent(old -> {
            jdbc.update("UPDATE certificates SET reviewed_by = ? WHERE reviewed_by = ?", admin.getId(), old.getId());
            deleteUserData(old.getId());
            log.info("Removed the old demo admin account");
        });

        if (created) log.info("Created the admin account");
        else if (converted) log.info("Turned the old demo admin into the admin account");
    }

    private void removeDemoStudent() {
        users.findByEmailIgnoreCase(OLD_DEMO_STUDENT).ifPresent(u -> {
            deleteUserData(u.getId());
            log.info("Removed the old demo student account and its data");
        });
    }

    /** Deletes a user and every row that belongs to them, children first. */
    private void deleteUserData(Long userId) {
        jdbc.update("DELETE FROM proctor_flags WHERE attempt_id IN (SELECT id FROM exam_attempts WHERE user_id = ?)", userId);
        jdbc.update("DELETE FROM certificates WHERE user_id = ?", userId);
        jdbc.update("UPDATE certificates SET reviewed_by = NULL WHERE reviewed_by = ?", userId);
        jdbc.update("DELETE FROM exam_attempts WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM quiz_attempts WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM lesson_progress WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM bookmarks WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM lesson_notes WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM enrollments WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM password_reset_tokens WHERE user_id = ?", userId);
        jdbc.update("DELETE FROM users WHERE id = ?", userId);
    }
}
