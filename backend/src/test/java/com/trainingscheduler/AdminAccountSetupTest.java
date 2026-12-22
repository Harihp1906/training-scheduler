package com.trainingscheduler;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.trainingscheduler.config.AdminAccountSetup;
import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

/** The old public demo logins are removed, and the demo admin becomes the configured admin. */
@SpringBootTest
@ActiveProfiles("test")
class AdminAccountSetupTest {

    @Autowired UserRepository users;
    @Autowired PasswordEncoder encoder;
    @Autowired JdbcTemplate jdbc;

    @Test
    void demoAdminBecomesTheRealAdminAndDemoStudentIsDeleted() throws Exception {
        User demoAdmin = user("Demo Admin", "admin@demo.com", "admin123", Role.ADMIN);
        User demoStudent = user("Demo Student", "student@demo.com", "student123", Role.STUDENT);
        jdbc.update("INSERT INTO enrollments (user_id, course_id, enrolled_at) VALUES (?, 1, CURRENT_TIMESTAMP)", demoStudent.getId());

        new AdminAccountSetup(users, encoder, jdbc, "Owner@Example.com", "owner-password", "Owner").run(null);

        User owner = users.findByEmailIgnoreCase("owner@example.com").orElseThrow();
        assertThat(owner.getId()).isEqualTo(demoAdmin.getId());   // same account, so its history stays
        assertThat(owner.getRole()).isEqualTo(Role.ADMIN);
        assertThat(owner.getFullName()).isEqualTo("Owner");
        assertThat(encoder.matches("owner-password", owner.getPasswordHash())).isTrue();
        assertThat(users.existsByEmailIgnoreCase("admin@demo.com")).isFalse();
        assertThat(users.existsByEmailIgnoreCase("student@demo.com")).isFalse();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM enrollments WHERE user_id = ?", Integer.class, demoStudent.getId())).isZero();

        // Changing the password in the settings changes it on the next start.
        new AdminAccountSetup(users, encoder, jdbc, "owner@example.com", "a-new-password", "Owner").run(null);
        assertThat(encoder.matches("a-new-password", users.findByEmailIgnoreCase("owner@example.com").orElseThrow().getPasswordHash())).isTrue();
    }

    @Test
    void weakAdminPasswordStopsStartup() {
        assertThatThrownBy(() -> new AdminAccountSetup(users, encoder, jdbc, "x@example.com", "short", "X").run(null))
                .hasMessageContaining("at least 8 characters");
    }

    private User user(String name, String email, String password, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(password));
        u.setRole(role);
        u.setStatus(UserStatus.ACTIVE);
        return users.save(u);
    }
}
