package com.trainingscheduler.controller;

import com.trainingscheduler.dto.QuizDtos.QuizAttemptRequest;
import com.trainingscheduler.dto.QuizDtos.QuizResult;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizzes;
    private final CurrentUser currentUser;

    public QuizController(QuizService quizzes, CurrentUser currentUser) {
        this.quizzes = quizzes;
        this.currentUser = currentUser;
    }

    @PostMapping("/{id}/attempts")
    public QuizResult attempt(@PathVariable Long id, @Valid @RequestBody QuizAttemptRequest req) {
        return quizzes.attempt(currentUser.get(), id, req.answers());
    }
}
