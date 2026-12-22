package com.trainingscheduler.service;

/** Delivers a password-reset link to a user's email address. */
public interface ResetMailer {
    void send(String toEmail, String name, String link);
}
