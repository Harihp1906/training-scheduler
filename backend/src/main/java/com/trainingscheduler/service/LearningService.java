package com.trainingscheduler.service;

import com.trainingscheduler.dto.LearningDtos.BookmarkResponse;
import com.trainingscheduler.dto.LearningDtos.CourseProgress;
import com.trainingscheduler.dto.LearningDtos.DayCount;
import com.trainingscheduler.dto.LearningDtos.EnrollmentResponse;
import com.trainingscheduler.dto.LearningDtos.LessonState;
import com.trainingscheduler.dto.LearningDtos.ProgressResponse;
import com.trainingscheduler.dto.LearningDtos.Stats;
import com.trainingscheduler.dto.LearningDtos.SummaryResponse;
import com.trainingscheduler.entity.Bookmark;
import com.trainingscheduler.entity.CertificateStatus;
import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.Enrollment;
import com.trainingscheduler.entity.Lesson;
import com.trainingscheduler.entity.LessonNote;
import com.trainingscheduler.entity.LessonProgress;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.BookmarkRepository;
import com.trainingscheduler.repository.CertificateRepository;
import com.trainingscheduler.repository.EnrollmentRepository;
import com.trainingscheduler.repository.LessonNoteRepository;
import com.trainingscheduler.repository.LessonProgressRepository;
import com.trainingscheduler.repository.LessonRepository;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearningService {

    private final CourseService courseService;
    private final LessonRepository lessons;
    private final EnrollmentRepository enrollments;
    private final LessonProgressRepository progress;
    private final BookmarkRepository bookmarks;
    private final LessonNoteRepository notes;
    private final CertificateRepository certificates;
    private final ZoneId zone;

    public LearningService(CourseService courseService, LessonRepository lessons, EnrollmentRepository enrollments,
                           LessonProgressRepository progress, BookmarkRepository bookmarks, LessonNoteRepository notes,
                           CertificateRepository certificates, @Value("${app.time-zone}") String timeZone) {
        this.courseService = courseService;
        this.lessons = lessons;
        this.enrollments = enrollments;
        this.progress = progress;
        this.bookmarks = bookmarks;
        this.notes = notes;
        this.certificates = certificates;
        this.zone = ZoneId.of(timeZone);
    }

    // ---------- enrollments ----------

    /** Enrolling twice is harmless: the existing enrollment is returned. */
    @Transactional
    public EnrollmentResponse enroll(User user, Long courseId) {
        Course course = courseService.find(courseId);
        if (!course.isPublished()) throw ApiException.notFound("Course not found.");
        return enrollment(ensureEnrollment(user, course));
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> enrollmentsOf(Long userId) {
        return enrollments.findByUserIdOrderByEnrolledAtDesc(userId).stream().map(this::enrollment).toList();
    }

    public EnrollmentResponse enrollment(Enrollment e) {
        Course c = e.getCourse();
        int read = (int) progress.countByUserIdAndLessonCourseId(e.getUser().getId(), c.getId());
        return new EnrollmentResponse(e.getId(), Mapper.courseRef(c), read, c.getTotalLessons(),
                Mapper.percent(read, c.getTotalLessons()), Mapper.lesson(e.getLastLesson()),
                Mapper.lesson(nextLesson(e.getUser().getId(), c.getId())), e.getEnrolledAt());
    }

    /** Percent of lessons read in one enrollment (used by admin pages too). */
    public int progressPercent(Enrollment e) {
        long read = progress.countByUserIdAndLessonCourseId(e.getUser().getId(), e.getCourse().getId());
        return Mapper.percent(read, e.getCourse().getTotalLessons());
    }

    private Enrollment ensureEnrollment(User user, Course course) {
        return enrollments.findByUserIdAndCourseId(user.getId(), course.getId()).orElseGet(() -> {
            Enrollment e = new Enrollment();
            e.setUser(user);
            e.setCourse(course);
            return enrollments.save(e);
        });
    }

    /** Lessons are open only to students enrolled in the course. */
    private Enrollment requireEnrollment(User user, Course course) {
        return enrollments.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseThrow(() -> ApiException.forbidden("Enroll in this course to open its lessons."));
    }

    // ---------- lesson progress ----------

    @Transactional(readOnly = true)
    public ProgressResponse courseProgress(User user, Long courseId) {
        Course c = courseService.find(courseId);
        List<String> slugs = progress.findByUserIdAndLessonCourseId(user.getId(), courseId).stream()
                .map(p -> p.getLesson().getSlug()).toList();
        Lesson last = enrollments.findByUserIdAndCourseId(user.getId(), courseId).map(Enrollment::getLastLesson).orElse(null);
        return new ProgressResponse(courseId, c.getTotalLessons(), slugs.size(),
                Mapper.percent(slugs.size(), c.getTotalLessons()), slugs, Mapper.lesson(last));
    }

    @Transactional
    public ProgressResponse markRead(User user, Long courseId, String slug) {
        Lesson lesson = lesson(courseId, slug);
        requireEnrollment(user, lesson.getCourse());
        if (progress.findByUserIdAndLessonId(user.getId(), lesson.getId()).isEmpty()) {
            LessonProgress p = new LessonProgress();
            p.setUser(user);
            p.setLesson(lesson);
            p.setReadAt(Instant.now());
            progress.save(p);
        }
        return courseProgress(user, courseId);
    }

    @Transactional
    public ProgressResponse markUnread(User user, Long courseId, String slug) {
        Lesson lesson = lesson(courseId, slug);
        progress.findByUserIdAndLessonId(user.getId(), lesson.getId()).ifPresent(progress::delete);
        return courseProgress(user, courseId);
    }

    /** Remembers the last lesson opened, for the dashboard's "continue where you left off" card. */
    @Transactional
    public void recordVisit(User user, Long courseId, String slug) {
        Lesson lesson = lesson(courseId, slug);
        Enrollment e = requireEnrollment(user, lesson.getCourse());
        e.setLastLesson(lesson);
        e.setLastVisitedAt(Instant.now());
    }

    @Transactional(readOnly = true)
    public LessonState lessonState(User user, Long courseId, String slug) {
        Lesson lesson = lesson(courseId, slug);
        Long uid = user.getId();
        return new LessonState(slug,
                progress.findByUserIdAndLessonId(uid, lesson.getId()).isPresent(),
                bookmarks.findByUserIdAndLessonId(uid, lesson.getId()).isPresent(),
                notes.findByUserIdAndLessonId(uid, lesson.getId()).map(LessonNote::getContent).orElse(""));
    }

    @Transactional
    public LessonState setBookmark(User user, Long courseId, String slug, boolean on) {
        Lesson lesson = lesson(courseId, slug);
        requireEnrollment(user, lesson.getCourse());
        var existing = bookmarks.findByUserIdAndLessonId(user.getId(), lesson.getId());
        if (on && existing.isEmpty()) {
            Bookmark b = new Bookmark();
            b.setUser(user);
            b.setLesson(lesson);
            b.setCreatedAt(Instant.now());
            bookmarks.save(b);
        } else if (!on) {
            existing.ifPresent(bookmarks::delete);
        }
        bookmarks.flush();
        return lessonState(user, courseId, slug);
    }

    /** An empty note deletes the note. */
    @Transactional
    public LessonState saveNote(User user, Long courseId, String slug, String content) {
        Lesson lesson = lesson(courseId, slug);
        requireEnrollment(user, lesson.getCourse());
        var existing = notes.findByUserIdAndLessonId(user.getId(), lesson.getId());
        if (content == null || content.isBlank()) {
            existing.ifPresent(notes::delete);
        } else {
            LessonNote n = existing.orElseGet(() -> {
                LessonNote created = new LessonNote();
                created.setUser(user);
                created.setLesson(lesson);
                return created;
            });
            n.setContent(content);
            n.setUpdatedAt(Instant.now());
            notes.save(n);
        }
        notes.flush();
        return lessonState(user, courseId, slug);
    }

    @Transactional(readOnly = true)
    public List<BookmarkResponse> bookmarksOf(User user) {
        return bookmarks.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(b -> new BookmarkResponse(Mapper.lesson(b.getLesson()), b.getCreatedAt())).toList();
    }

    // ---------- dashboard ----------

    @Transactional(readOnly = true)
    public SummaryResponse summary(User user) {
        Long uid = user.getId();
        LocalDate today = LocalDate.now(zone);

        // Lessons read per day over the last year is plenty for a streak.
        Instant since = today.minusDays(366).atStartOfDay(zone).toInstant();
        Map<LocalDate, Integer> perDay = new HashMap<>();
        for (LessonProgress p : progress.findByUserIdAndReadAtAfter(uid, since)) {
            perDay.merge(p.getReadAt().atZone(zone).toLocalDate(), 1, Integer::sum);
        }

        // Same rule as the frontend: a streak survives until the end of the day after the last reading day.
        LocalDate d = perDay.containsKey(today) ? today : today.minusDays(1);
        int streak = 0;
        while (perDay.containsKey(d)) {
            streak++;
            d = d.minusDays(1);
        }

        List<DayCount> week = new java.util.ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            DayOfWeek dow = day.getDayOfWeek();
            week.add(new DayCount(day.toString(), dow.getDisplayName(TextStyle.SHORT, Locale.ENGLISH), perDay.getOrDefault(day, 0)));
        }

        Lesson last = enrollments.findFirstByUserIdAndLastVisitedAtNotNullOrderByLastVisitedAtDesc(uid)
                .map(Enrollment::getLastLesson).orElse(null);

        Map<Long, Long> readByCourse = progress.findByUserId(uid).stream()
                .collect(Collectors.groupingBy(p -> p.getLesson().getCourse().getId(), Collectors.counting()));
        List<CourseProgress> courses = enrollments.findByUserId(uid).stream()
                .map(e -> {
                    Course c = e.getCourse();
                    int read = readByCourse.getOrDefault(c.getId(), 0L).intValue();
                    return new CourseProgress(c.getId(), c.getTitle(), c.getCategory(), c.getContentKey(), read,
                            c.getTotalLessons(), Mapper.percent(read, c.getTotalLessons()), Mapper.lesson(nextLesson(uid, c.getId())));
                })
                .sorted(Comparator.comparingInt(CourseProgress::percent).reversed())
                .toList();

        Stats stats = new Stats(
                (int) courses.stream().filter(c -> c.completedLessons() > 0).count(),
                progress.countByUserId(uid),
                bookmarks.countByUserId(uid),
                notes.countByUserId(uid),
                certificates.countByUserIdAndStatus(uid, CertificateStatus.VALID));

        return new SummaryResponse(streak, week, Mapper.lesson(last), stats, courses);
    }

    /** The first lesson not read yet, in course order; the last lesson once everything is read. */
    public Lesson nextLesson(Long userId, Long courseId) {
        Set<String> read = readSlugs(userId, courseId);
        List<Lesson> all = lessons.findByCourseIdOrderByPositionAsc(courseId);
        return all.stream().filter(l -> !read.contains(l.getSlug())).findFirst()
                .orElse(all.isEmpty() ? null : all.get(all.size() - 1));
    }

    /** Slugs of the lessons a student has read in a course. */
    public Set<String> readSlugs(Long userId, Long courseId) {
        return progress.findByUserIdAndLessonCourseId(userId, courseId).stream()
                .map(p -> p.getLesson().getSlug()).collect(Collectors.toSet());
    }

    private Lesson lesson(Long courseId, String slug) {
        return lessons.findByCourseIdAndSlug(courseId, slug)
                .orElseThrow(() -> ApiException.notFound("Lesson not found."));
    }
}
