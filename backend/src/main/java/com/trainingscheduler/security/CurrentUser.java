package com.trainingscheduler.security;

import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

/** Loads the signed-in user from the JWT. Blocked users are refused even if their token is still valid. */
@Component
public class CurrentUser {

    private final UserRepository users;

    public CurrentUser(UserRepository users) {
        this.users = users;
    }

    public User get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please sign in to continue.");
        }
        User user = users.findById(Long.valueOf(jwt.getSubject()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Your account no longer exists."));
        if (user.getStatus() == UserStatus.BLOCKED) {
            throw ApiException.forbidden("Your account has been blocked. Please contact the admin.");
        }
        return user;
    }
}
