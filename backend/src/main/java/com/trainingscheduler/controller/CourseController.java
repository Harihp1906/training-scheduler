package com.trainingscheduler.controller;

import com.trainingscheduler.dto.CourseDtos.CourseRequest;
import com.trainingscheduler.dto.CourseDtos.CourseResponse;
import com.trainingscheduler.dto.QuizDtos.QuizResponse;
import com.trainingscheduler.service.CourseService;
import com.trainingscheduler.service.QuizService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courses;
    private final QuizService quizzes;

    public CourseController(CourseService courses, QuizService quizzes) {
        this.courses = courses;
        this.quizzes = quizzes;
    }

    @GetMapping
    public List<CourseResponse> list() {
        return courses.listPublished();
    }

    @GetMapping("/all")
    public List<CourseResponse> all() {
        return courses.listAll();
    }

    @GetMapping("/{id}")
    public CourseResponse detail(@PathVariable Long id, Authentication auth) {
        boolean admin = auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long userId = auth != null && auth.getPrincipal() instanceof Jwt jwt ? Long.valueOf(jwt.getSubject()) : null;
        return courses.detail(id, admin, userId);
    }

    @GetMapping("/{id}/quiz")
    public QuizResponse quiz(@PathVariable Long id) {
        return quizzes.forCourse(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse create(@Valid @RequestBody CourseRequest req) {
        return courses.create(req);
    }

    @PutMapping("/{id}")
    public CourseResponse update(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return courses.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        courses.delete(id);
    }
}
