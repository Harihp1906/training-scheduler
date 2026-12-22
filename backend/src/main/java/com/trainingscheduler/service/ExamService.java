package com.trainingscheduler.service;

import com.trainingscheduler.dto.ExamDtos.Eligibility;
import com.trainingscheduler.dto.ExamDtos.ExamPaper;
import com.trainingscheduler.dto.ExamDtos.ExamResult;
import com.trainingscheduler.dto.ExamDtos.FlagRequest;
import com.trainingscheduler.dto.ExamDtos.FlagResult;
import com.trainingscheduler.dto.ExamDtos.PaperQuestion;
import com.trainingscheduler.entity.AttemptStatus;
import com.trainingscheduler.entity.Certificate;
import com.trainingscheduler.entity.CertificateStatus;
import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.ExamAttempt;
import com.trainingscheduler.entity.ExamQuestion;
import com.trainingscheduler.entity.ProctorFlag;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.CertificateRepository;
import com.trainingscheduler.repository.EnrollmentRepository;
import com.trainingscheduler.repository.ExamAttemptRepository;
import com.trainingscheduler.repository.ExamQuestionRepository;
import com.trainingscheduler.repository.LessonProgressRepository;
import com.trainingscheduler.repository.ProctorFlagRepository;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The final exam. The server picks the questions, shuffles their options and keeps the order in the attempt's
 * layout, so the correct answers never leave the server and a score can't be faked from the browser.
 */
@Service
public class ExamService {

    /** Extra time allowed for a slow network after the timer reaches zero. */
    private static final Duration GRACE = Duration.ofMinutes(2);
    private static final int MAX_FLAGS_PER_ATTEMPT = 500;
    /** Flags that count as warnings. Reaching the limit ends the exam as a failed attempt. Others are only recorded. */
    public static final Set<String> WARNING_TYPES = Set.of("fullscreen", "headset", "phone");
    private static final List<CertificateStatus> BLOCKING = List.of(CertificateStatus.VALID, CertificateStatus.PENDING);

    private final CourseService courseService;
    private final ExamQuestionRepository questions;
    private final ExamAttemptRepository attempts;
    private final ProctorFlagRepository flags;
    private final CertificateRepository certificates;
    private final EnrollmentRepository enrollments;
    private final LessonProgressRepository progress;
    private final SecureRandom random = new SecureRandom();

    private final int questionCount;
    private final int timeLimitMinutes;
    private final int passPercent;
    private final int maxAttempts;
    private final int maxWarnings;

    public ExamService(CourseService courseService, ExamQuestionRepository questions, ExamAttemptRepository attempts,
                       ProctorFlagRepository flags, CertificateRepository certificates, EnrollmentRepository enrollments,
                       LessonProgressRepository progress,
                       @Value("${app.exam.question-count}") int questionCount,
                       @Value("${app.exam.time-limit-minutes}") int timeLimitMinutes,
                       @Value("${app.exam.pass-percent}") int passPercent,
                       @Value("${app.exam.max-attempts}") int maxAttempts,
                       @Value("${app.exam.max-warnings:3}") int maxWarnings) {
        this.courseService = courseService;
        this.questions = questions;
        this.attempts = attempts;
        this.flags = flags;
        this.certificates = certificates;
        this.enrollments = enrollments;
        this.progress = progress;
        this.questionCount = questionCount;
        this.timeLimitMinutes = timeLimitMinutes;
        this.passPercent = passPercent;
        this.maxAttempts = maxAttempts;
        this.maxWarnings = maxWarnings;
    }

    @Transactional
    public Eligibility eligibility(User user, Long courseId) {
        Course course = courseService.find(courseId);
        closeExpired(user, courseId);
        Long uid = user.getId();
        int read = (int) progress.countByUserIdAndLessonCourseId(uid, courseId);
        long used = attempts.countByUserIdAndCourseId(uid, courseId);
        long left = Math.max(0, maxAttempts - used);
        Certificate cert = latestBlockingCertificate(uid, courseId);
        Long inProgress = attempts.findFirstByUserIdAndCourseIdAndStatusOrderByStartedAtDesc(uid, courseId, AttemptStatus.IN_PROGRESS)
                .map(ExamAttempt::getId).orElse(null);

        String reason = null;
        if (enrollments.findByUserIdAndCourseId(uid, courseId).isEmpty()) reason = "enroll";
        else if (cert != null && cert.getStatus() == CertificateStatus.VALID) reason = "certified";
        else if (cert != null) reason = "pending";
        else if (inProgress != null) reason = null; // they may resume
        else if (read < course.getTotalLessons()) reason = "lessons";
        else if (left <= 0) reason = "attempts";

        return new Eligibility(reason == null, reason, read, course.getTotalLessons(), used, left, maxAttempts,
                questionCount, timeLimitMinutes, passPercent, inProgress,
                cert == null ? null : Mapper.certificate(cert, List.of(), false), maxWarnings);
    }

    /** Starts an attempt (using up one of the allowed attempts) or resumes the one in progress. */
    @Transactional
    public ExamPaper start(User user, Long courseId) {
        Course course = courseService.find(courseId);
        var resumable = attempts.findFirstByUserIdAndCourseIdAndStatusOrderByStartedAtDesc(user.getId(), courseId, AttemptStatus.IN_PROGRESS)
                .filter(a -> Instant.now().isBefore(a.getExpiresAt().plus(GRACE)));
        if (resumable.isPresent()) return paper(resumable.get());

        Eligibility e = eligibility(user, courseId);
        if (!e.eligible()) throw ApiException.forbidden(switch (e.reason()) {
            case "enroll" -> "Enroll in this course first.";
            case "certified" -> "You already have a certificate for this course.";
            case "pending" -> "Your certificate is waiting for the admin's review.";
            case "lessons" -> "Finish all " + e.totalLessons() + " lessons to unlock the exam.";
            case "attempts" -> "You have used all " + maxAttempts + " attempts.";
            default -> "You can't take this exam right now.";
        });

        List<ExamQuestion> pool = new ArrayList<>(questions.findByCourseId(courseId));
        if (pool.isEmpty()) throw ApiException.notFound("This course has no exam yet.");
        Collections.shuffle(pool, random);
        List<ExamQuestion> chosen = pool.subList(0, Math.min(questionCount, pool.size()));

        // Layout: "questionId:2,0,3,1;..." -> shown option i is the stored option perm[i].
        StringBuilder layout = new StringBuilder();
        for (ExamQuestion q : chosen) {
            List<Integer> perm = new ArrayList<>();
            for (int i = 0; i < q.getOptions().size(); i++) perm.add(i);
            Collections.shuffle(perm, random);
            if (!layout.isEmpty()) layout.append(';');
            layout.append(q.getId()).append(':')
                    .append(perm.stream().map(String::valueOf).collect(Collectors.joining(",")));
        }

        Instant now = Instant.now();
        ExamAttempt a = new ExamAttempt();
        a.setUser(user);
        a.setCourse(course);
        a.setStatus(AttemptStatus.IN_PROGRESS);
        a.setStartedAt(now);
        a.setExpiresAt(now.plus(Duration.ofMinutes(timeLimitMinutes)));
        a.setLayout(layout.toString());
        a.setTotalQuestions(chosen.size());
        return paper(attempts.save(a));
    }

    /**
     * Records a proctoring flag. Leaving full screen, headphones and a phone count as warnings; when they reach
     * the limit the exam ends: the attempt is used, counts as failed, no marks are shown and no certificate is made.
     */
    @Transactional
    public FlagResult addFlag(User user, Long attemptId, FlagRequest req) {
        ExamAttempt a = owned(user, attemptId);
        if (a.isTerminated()) return flagResult(a, false);
        if (a.getStatus() != AttemptStatus.IN_PROGRESS) throw ApiException.conflict("This attempt has already been submitted.");
        boolean counted = WARNING_TYPES.contains(req.type());
        if (counted || flags.countByAttemptId(attemptId) < MAX_FLAGS_PER_ATTEMPT) {
            ProctorFlag f = new ProctorFlag();
            f.setAttempt(a);
            f.setType(req.type());
            f.setLabel(req.label() == null || req.label().isBlank() ? req.type() : req.label());
            f.setExamTime(req.examTime());
            f.setOccurredAt(Instant.now());
            flags.save(f);
        }
        if (counted && flags.countByAttemptIdAndTypeIn(attemptId, WARNING_TYPES) >= maxWarnings) {
            grade(a, Map.of());   // nothing counts: score 0, not passed
            a.setTerminated(true);
        }
        return flagResult(a, counted);
    }

    private FlagResult flagResult(ExamAttempt a, boolean counted) {
        long left = Math.max(0, maxAttempts - attempts.countByUserIdAndCourseId(a.getUser().getId(), a.getCourse().getId()));
        return new FlagResult(flags.countByAttemptIdAndTypeIn(a.getId(), WARNING_TYPES), maxWarnings, counted, a.isTerminated(), left);
    }

    @Transactional
    public ExamResult submit(User user, Long attemptId, Map<Long, Integer> answers) {
        ExamAttempt a = owned(user, attemptId);
        if (a.isTerminated()) {
            throw ApiException.conflict("This exam was ended after " + maxWarnings + " warnings, so it counts as a failed attempt.");
        }
        if (a.getStatus() != AttemptStatus.IN_PROGRESS) throw ApiException.conflict("This attempt has already been submitted.");
        boolean late = Instant.now().isAfter(a.getExpiresAt().plus(GRACE));
        // Answers sent long after the timer ran out are ignored: the attempt is graded as if nothing was answered.
        grade(a, late || answers == null ? Map.of() : answers);
        String certStatus = a.isPassed() ? requestCertificate(a).getStatus().name() : null;
        long left = Math.max(0, maxAttempts - attempts.countByUserIdAndCourseId(user.getId(), a.getCourse().getId()));
        return new ExamResult(a.getId(), a.getScore(), a.getCorrectCount(), a.getTotalQuestions(), a.isPassed(),
                passPercent, left, certStatus, late);
    }

    private void grade(ExamAttempt a, Map<Long, Integer> answers) {
        Map<Long, ExamQuestion> byId = questions.findAllById(questionIds(a)).stream()
                .collect(Collectors.toMap(ExamQuestion::getId, Function.identity()));
        int correct = 0;
        for (String part : a.getLayout().split(";")) {
            String[] bits = part.split(":");
            Long qid = Long.valueOf(bits[0]);
            String[] perm = bits[1].split(",");
            Integer shown = answers.get(qid);
            ExamQuestion q = byId.get(qid);
            if (q == null || shown == null || shown < 0 || shown >= perm.length) continue;
            if (Integer.parseInt(perm[shown]) == q.getAnswerIndex()) correct++;
        }
        int score = Mapper.percent(correct, a.getTotalQuestions());
        a.setCorrectCount(correct);
        a.setScore(score);
        a.setPassed(score >= passPercent);
        a.setStatus(AttemptStatus.SUBMITTED);
        a.setSubmittedAt(Instant.now());
    }

    /** A pass creates a certificate request that waits for the admin. */
    private Certificate requestCertificate(ExamAttempt a) {
        Certificate existing = latestBlockingCertificate(a.getUser().getId(), a.getCourse().getId());
        if (existing != null) return existing;
        Certificate c = new Certificate();
        c.setUser(a.getUser());
        c.setCourse(a.getCourse());
        c.setAttempt(a);
        c.setScore(a.getScore());
        c.setGrade(Mapper.grade(a.getScore()));
        c.setStatus(CertificateStatus.PENDING);
        c.setRequestedAt(Instant.now());
        return certificates.save(c);
    }

    /** An attempt left open past its time (closed tab, lost connection) is graded with no answers. */
    private void closeExpired(User user, Long courseId) {
        attempts.findFirstByUserIdAndCourseIdAndStatusOrderByStartedAtDesc(user.getId(), courseId, AttemptStatus.IN_PROGRESS)
                .filter(a -> Instant.now().isAfter(a.getExpiresAt().plus(GRACE)))
                .ifPresent(a -> grade(a, Map.of()));
    }

    private ExamPaper paper(ExamAttempt a) {
        Map<Long, ExamQuestion> byId = questions.findAllById(questionIds(a)).stream()
                .collect(Collectors.toMap(ExamQuestion::getId, Function.identity()));
        List<PaperQuestion> list = new ArrayList<>();
        for (String part : a.getLayout().split(";")) {
            String[] bits = part.split(":");
            ExamQuestion q = byId.get(Long.valueOf(bits[0]));
            if (q == null) continue;
            List<String> shown = new ArrayList<>();
            for (String idx : bits[1].split(",")) shown.add(q.getOptions().get(Integer.parseInt(idx)));
            list.add(new PaperQuestion(q.getId(), q.getText(), shown));
        }
        Course c = a.getCourse();
        return new ExamPaper(a.getId(), c.getId(), c.getTitle(), a.getStartedAt(), a.getExpiresAt(),
                timeLimitMinutes, passPercent, list, flags.countByAttemptIdAndTypeIn(a.getId(), WARNING_TYPES), maxWarnings);
    }

    private List<Long> questionIds(ExamAttempt a) {
        List<Long> ids = new ArrayList<>();
        for (String part : a.getLayout().split(";")) ids.add(Long.valueOf(part.substring(0, part.indexOf(':'))));
        return ids;
    }

    private ExamAttempt owned(User user, Long attemptId) {
        ExamAttempt a = attempts.findById(attemptId).orElseThrow(() -> ApiException.notFound("Attempt not found."));
        if (!a.getUser().getId().equals(user.getId())) throw ApiException.notFound("Attempt not found.");
        return a;
    }

    private Certificate latestBlockingCertificate(Long userId, Long courseId) {
        return certificates.findByUserIdAndCourseIdAndStatusIn(userId, courseId, BLOCKING).stream().findFirst().orElse(null);
    }
}
