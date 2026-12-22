package com.trainingscheduler.controller;

import com.trainingscheduler.dto.LearningDtos.BookmarkResponse;
import com.trainingscheduler.dto.LearningDtos.LessonState;
import com.trainingscheduler.dto.LearningDtos.NoteRequest;
import com.trainingscheduler.dto.LearningDtos.ProgressResponse;
import com.trainingscheduler.dto.LearningDtos.SummaryResponse;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.LearningService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Lessons are addressed by course id and lesson slug, e.g. /api/learning/courses/1/lessons/w1-d1-introduction. */
@RestController
@RequestMapping("/api/learning")
public class LearningController {

    private final LearningService learning;
    private final CurrentUser currentUser;

    public LearningController(LearningService learning, CurrentUser currentUser) {
        this.learning = learning;
        this.currentUser = currentUser;
    }

    @GetMapping("/summary")
    public SummaryResponse summary() {
        return learning.summary(currentUser.get());
    }

    @GetMapping("/bookmarks")
    public List<BookmarkResponse> bookmarks() {
        return learning.bookmarksOf(currentUser.get());
    }

    @GetMapping("/courses/{courseId}/progress")
    public ProgressResponse progress(@PathVariable Long courseId) {
        return learning.courseProgress(currentUser.get(), courseId);
    }

    @GetMapping("/courses/{courseId}/lessons/{slug}")
    public LessonState lesson(@PathVariable Long courseId, @PathVariable String slug) {
        return learning.lessonState(currentUser.get(), courseId, slug);
    }

    @PutMapping("/courses/{courseId}/lessons/{slug}/read")
    public ProgressResponse markRead(@PathVariable Long courseId, @PathVariable String slug) {
        return learning.markRead(currentUser.get(), courseId, slug);
    }

    @DeleteMapping("/courses/{courseId}/lessons/{slug}/read")
    public ProgressResponse markUnread(@PathVariable Long courseId, @PathVariable String slug) {
        return learning.markUnread(currentUser.get(), courseId, slug);
    }

    @PostMapping("/courses/{courseId}/lessons/{slug}/visit")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void visit(@PathVariable Long courseId, @PathVariable String slug) {
        learning.recordVisit(currentUser.get(), courseId, slug);
    }

    @PutMapping("/courses/{courseId}/lessons/{slug}/bookmark")
    public LessonState bookmark(@PathVariable Long courseId, @PathVariable String slug) {
        return learning.setBookmark(currentUser.get(), courseId, slug, true);
    }

    @DeleteMapping("/courses/{courseId}/lessons/{slug}/bookmark")
    public LessonState unbookmark(@PathVariable Long courseId, @PathVariable String slug) {
        return learning.setBookmark(currentUser.get(), courseId, slug, false);
    }

    @PutMapping("/courses/{courseId}/lessons/{slug}/note")
    public LessonState note(@PathVariable Long courseId, @PathVariable String slug, @Valid @RequestBody NoteRequest req) {
        return learning.saveNote(currentUser.get(), courseId, slug, req.content());
    }
}
