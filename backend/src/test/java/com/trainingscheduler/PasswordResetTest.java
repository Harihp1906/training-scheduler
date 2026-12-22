package com.trainingscheduler;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.trainingscheduler.service.ResetMailer;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Forgot password: the email carries a one-time link that sets a new password. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PasswordResetTest {

    /** Catches the links instead of sending email. */
    @TestConfiguration
    static class CaptureMail {
        static final List<String> LINKS = new ArrayList<>();

        @Bean
        @Primary
        ResetMailer capturingMailer() {
            return (to, name, link) -> LINKS.add(to + " " + link);
        }
    }

    @Autowired MockMvc mvc;

    @Test
    void forgottenPasswordCanBeResetOnceThroughTheEmailedLink() throws Exception {
        send("/api/auth/register", "{\"fullName\":\"Forgetful\",\"email\":\"forgot@x.com\",\"password\":\"old-pass\"}", 201);

        // Same answer for an unknown email, and nothing is sent.
        send("/api/auth/forgot-password", "{\"email\":\"nobody@x.com\"}", 200);
        assertThat(CaptureMail.LINKS).isEmpty();

        send("/api/auth/forgot-password", "{\"email\":\"FORGOT@x.com\"}", 200);
        assertThat(CaptureMail.LINKS).hasSize(1);
        String link = CaptureMail.LINKS.get(0);
        assertThat(link).startsWith("forgot@x.com http://localhost:3000/reset-password?token=");
        String token = link.substring(link.indexOf("token=") + 6);

        // Asking again straight away doesn't send a second email.
        send("/api/auth/forgot-password", "{\"email\":\"forgot@x.com\"}", 200);
        assertThat(CaptureMail.LINKS).hasSize(1);

        send("/api/auth/reset-password", "{\"token\":\"wrong\",\"newPassword\":\"new-pass\"}", 400);
        send("/api/auth/reset-password", "{\"token\":\"" + token + "\",\"newPassword\":\"new\"}", 400);   // too short
        send("/api/auth/reset-password", "{\"token\":\"" + token + "\",\"newPassword\":\"new-pass\"}", 200);
        send("/api/auth/reset-password", "{\"token\":\"" + token + "\",\"newPassword\":\"again-pass\"}", 400);   // used once already

        send("/api/auth/login", "{\"email\":\"forgot@x.com\",\"password\":\"old-pass\"}", 401);
        send("/api/auth/login", "{\"email\":\"forgot@x.com\",\"password\":\"new-pass\"}", 200);
    }

    private void send(String path, String body, int expected) throws Exception {
        mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().is(expected));
    }
}
