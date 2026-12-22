package com.trainingscheduler.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * Sends reset links over SMTP (spring.mail.* settings). When no mail server is set up, as on a fresh
 * local install, the link is written to the backend log instead, so the flow can still be tried.
 */
@Component
public class SmtpResetMailer implements ResetMailer {

    private static final Logger log = LoggerFactory.getLogger(SmtpResetMailer.class);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String from;

    public SmtpResetMailer(ObjectProvider<JavaMailSender> mailSender,
                           @Value("${app.mail.from:}") String from,
                           @Value("${spring.mail.username:}") String username) {
        this.mailSender = mailSender;
        this.from = from == null || from.isBlank() ? username : from;
    }

    @Override
    public void send(String toEmail, String name, String link) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.warn("Email is not set up (spring.mail.host), so the password-reset link for {} is only logged: {}", toEmail, link);
            return;
        }
        SimpleMailMessage mail = new SimpleMailMessage();
        if (from != null && !from.isBlank()) mail.setFrom(from);
        mail.setTo(toEmail);
        mail.setSubject("Reset your Training Scheduler password");
        mail.setText("""
                Hi %s,

                We received a request to reset the password for your Training Scheduler account.
                Open this link to choose a new password. It works once and expires in 30 minutes:

                %s

                If you didn't ask for this, you can ignore this email; your password stays the same.

                Training Scheduler
                """.formatted(name, link));
        sender.send(mail);
    }
}
