package com.trainingscheduler.controller;

import com.trainingscheduler.dto.LearningDtos.EnrollRequest;
import com.trainingscheduler.dto.LearningDtos.EnrollmentResponse;
import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.LearningService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final LearningService learning;
    private final CurrentUser currentUser;

    public EnrollmentController(LearningService learning, CurrentUser currentUser) {
        this.learning = learning;
        this.currentUser = currentUser;
    }

    @PostMapping
    public EnrollmentResponse enroll(@Valid @RequestBody EnrollRequest req) {
        return learning.enroll(currentUser.get(), req.courseId());
    }

    @GetMapping("/me")
    public List<EnrollmentResponse> mine() {
        return learning.enrollmentsOf(currentUser.get().getId());
    }

    /** Kept for the existing frontend call. Students may only read their own list. */
    @GetMapping("/user/{userId}")
    public List<EnrollmentResponse> ofUser(@PathVariable Long userId) {
        User me = currentUser.get();
        if (!me.getId().equals(userId) && me.getRole() != Role.ADMIN) {
            throw ApiException.forbidden("You can only see your own enrollments.");
        }
        return learning.enrollmentsOf(userId);
    }
}
