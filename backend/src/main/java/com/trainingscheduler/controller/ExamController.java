package com.trainingscheduler.controller;

import com.trainingscheduler.dto.ExamDtos.Eligibility;
import com.trainingscheduler.dto.ExamDtos.ExamPaper;
import com.trainingscheduler.dto.ExamDtos.ExamResult;
import com.trainingscheduler.dto.ExamDtos.FlagRequest;
import com.trainingscheduler.dto.ExamDtos.FlagResult;
import com.trainingscheduler.dto.ExamDtos.SubmitRequest;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.ExamService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamService exams;
    private final CurrentUser currentUser;

    public ExamController(ExamService exams, CurrentUser currentUser) {
        this.exams = exams;
        this.currentUser = currentUser;
    }

    @GetMapping("/{courseId}/eligibility")
    public Eligibility eligibility(@PathVariable Long courseId) {
        return exams.eligibility(currentUser.get(), courseId);
    }

    @PostMapping("/{courseId}/attempts")
    public ExamPaper start(@PathVariable Long courseId) {
        return exams.start(currentUser.get(), courseId);
    }

    @PostMapping("/attempts/{attemptId}/flags")
    public FlagResult flag(@PathVariable Long attemptId, @Valid @RequestBody FlagRequest req) {
        return exams.addFlag(currentUser.get(), attemptId, req);
    }

    @PostMapping("/attempts/{attemptId}/submit")
    public ExamResult submit(@PathVariable Long attemptId, @RequestBody SubmitRequest req) {
        return exams.submit(currentUser.get(), attemptId, req.answers());
    }
}
