package com.trainingscheduler.service;

import com.trainingscheduler.dto.QuizDtos.QuestionDto;
import com.trainingscheduler.dto.QuizDtos.QuestionRequest;
import com.trainingscheduler.dto.QuizDtos.QuizRequest;
import com.trainingscheduler.dto.QuizDtos.QuizResponse;
import com.trainingscheduler.dto.QuizDtos.QuizResult;
import com.trainingscheduler.entity.Quiz;
import com.trainingscheduler.entity.QuizAttempt;
import com.trainingscheduler.entity.QuizQuestion;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.QuizAttemptRepository;
import com.trainingscheduler.repository.QuizRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Practice quizzes: seeded for each built-in course, and written or edited by the admin. */
@Service
public class QuizService {

    private static final Set<String> TYPES = Set.of("PRACTICE", "FINAL_EXAM");
    private static final Set<String> STATUSES = Set.of("ACTIVE", "INACTIVE");

    private final QuizRepository quizzes;
    private final QuizAttemptRepository quizAttempts;
    private final CourseService courseService;

    public QuizService(QuizRepository quizzes, QuizAttemptRepository quizAttempts, CourseService courseService) {
        this.quizzes = quizzes;
        this.quizAttempts = quizAttempts;
        this.courseService = courseService;
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> adminList() {
        return quizzes.findAllByOrderByIdAsc().stream().map(q -> view(q, true)).toList();
    }

    @Transactional
    public QuizResponse create(QuizRequest req) {
        Quiz q = new Quiz();
        apply(q, req);
        return view(quizzes.save(q), true);
    }

    @Transactional
    public QuizResponse update(Long id, QuizRequest req) {
        Quiz q = find(id);
        apply(q, req);
        quizzes.flush();
        return view(q, true);
    }

    @Transactional
    public void delete(Long id) {
        Quiz q = find(id);
        quizAttempts.deleteByQuizId(id);
        quizzes.delete(q);
    }

    /** The first active quiz of a course, without the answers. */
    @Transactional(readOnly = true)
    public QuizResponse forCourse(Long courseId) {
        return quizzes.findByCourseIdAndStatusOrderByIdAsc(courseId, "ACTIVE").stream().findFirst()
                .map(q -> view(q, false))
                .orElseThrow(() -> ApiException.notFound("No quiz available for this course yet."));
    }

    /** answers[i] is the option picked for question i; null or -1 means no answer (time ran out). */
    @Transactional
    public QuizResult attempt(User user, Long quizId, List<Integer> answers) {
        Quiz q = find(quizId);
        if (!"ACTIVE".equals(q.getStatus())) throw ApiException.notFound("Quiz not found.");
        List<QuizQuestion> qs = q.getQuestions();
        int correct = 0;
        for (int i = 0; i < qs.size() && i < answers.size(); i++) {
            Integer a = answers.get(i);
            if (a != null && a == qs.get(i).getCorrectIndex()) correct++;
        }
        int score = Mapper.percent(correct, qs.size());
        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(q);
        attempt.setUser(user);
        attempt.setCorrectCount(correct);
        attempt.setTotalQuestions(qs.size());
        attempt.setScore(score);
        attempt.setPassed(score >= q.getPassScorePercent());
        quizAttempts.save(attempt);
        return new QuizResult(score, correct, qs.size(), attempt.isPassed());
    }

    private void apply(Quiz q, QuizRequest req) {
        String type = req.type().trim().toUpperCase();
        String status = req.status().trim().toUpperCase();
        if (!TYPES.contains(type)) throw ApiException.badRequest("Type must be PRACTICE or FINAL_EXAM.");
        if (!STATUSES.contains(status)) throw ApiException.badRequest("Status must be ACTIVE or INACTIVE.");
        q.setCourse(courseService.find(req.courseId()));
        q.setType(type);
        q.setChapter(req.chapter().trim());
        q.setTimeLimitSeconds(req.timeLimitSeconds());
        q.setPassScorePercent(req.passScorePercent());
        q.setStatus(status);
        q.getQuestions().clear();
        int position = 0;
        for (QuestionRequest r : req.questions()) {
            if (r.correctIndex() >= r.options().size()) {
                throw ApiException.badRequest("Question " + (position + 1) + ": pick which option is correct.");
            }
            QuizQuestion qq = new QuizQuestion();
            qq.setQuiz(q);
            qq.setPosition(position++);
            qq.setText(r.text().trim());
            qq.setOptions(new ArrayList<>(r.options().stream().map(String::trim).toList()));
            qq.setCorrectIndex(r.correctIndex());
            q.getQuestions().add(qq);
        }
    }

    private QuizResponse view(Quiz q, boolean admin) {
        List<QuestionDto> qs = q.getQuestions().stream()
                .map(x -> new QuestionDto(x.getText(), List.copyOf(x.getOptions()), admin ? x.getCorrectIndex() : null))
                .toList();
        return new QuizResponse(q.getId(), q.getCourse().getId(), q.getCourse().getTitle(), q.getType(), q.getChapter(),
                q.getTimeLimitSeconds(), q.getPassScorePercent(), q.getStatus(), qs,
                admin ? quizAttempts.countByQuizId(q.getId()) : null);
    }

    private Quiz find(Long id) {
        return quizzes.findById(id).orElseThrow(() -> ApiException.notFound("Quiz not found."));
    }
}
