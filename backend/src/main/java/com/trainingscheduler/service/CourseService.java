package com.trainingscheduler.service;

import com.trainingscheduler.dto.CourseDtos.Chapter;
import com.trainingscheduler.dto.CourseDtos.ChapterRequest;
import com.trainingscheduler.dto.CourseDtos.CourseRequest;
import com.trainingscheduler.dto.CourseDtos.CourseResponse;
import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.Lesson;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.CourseRepository;
import com.trainingscheduler.repository.EnrollmentRepository;
import com.trainingscheduler.repository.ExamQuestionRepository;
import com.trainingscheduler.repository.LessonRepository;
import com.trainingscheduler.repository.QuizAttemptRepository;
import com.trainingscheduler.repository.QuizRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CourseService {

    private static final Pattern NUMBER = Pattern.compile("(\\d+)");

    private final CourseRepository courses;
    private final LessonRepository lessons;
    private final EnrollmentRepository enrollments;
    private final ExamQuestionRepository examQuestions;
    private final QuizRepository quizzes;
    private final QuizAttemptRepository quizAttempts;

    public CourseService(CourseRepository courses, LessonRepository lessons, EnrollmentRepository enrollments,
                         ExamQuestionRepository examQuestions, QuizRepository quizzes,
                         QuizAttemptRepository quizAttempts) {
        this.courses = courses;
        this.lessons = lessons;
        this.enrollments = enrollments;
        this.examQuestions = examQuestions;
        this.quizzes = quizzes;
        this.quizAttempts = quizAttempts;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> listPublished() {
        return courses.findByPublishedTrueOrderByIdAsc().stream().map(c -> Mapper.course(c, null)).toList();
    }

    /** Admin list: every course, with how many students are enrolled. */
    @Transactional(readOnly = true)
    public List<CourseResponse> listAll() {
        return courses.findAllByOrderByIdAsc().stream()
                .map(c -> Mapper.course(c, enrollments.countByCourseId(c.getId()))).toList();
    }

    /**
     * Detail with the week-by-week outline. A hidden (unpublished) course is only shown to admins
     * and to students who were already enrolled, so they can finish it.
     */
    @Transactional(readOnly = true)
    public CourseResponse detail(Long id, boolean isAdmin, Long userId) {
        Course c = find(id);
        boolean enrolled = userId != null && enrollments.findByUserIdAndCourseId(userId, id).isPresent();
        if (!c.isPublished() && !isAdmin && !enrolled) throw ApiException.notFound("Course not found.");
        Map<Integer, List<Lesson>> byWeek = new LinkedHashMap<>();
        for (Lesson l : lessons.findByCourseIdOrderByPositionAsc(id)) {
            byWeek.computeIfAbsent(l.getWeekNumber(), k -> new ArrayList<>()).add(l);
        }
        List<Chapter> chapters = byWeek.entrySet().stream().map(e -> {
            List<Lesson> ls = e.getValue();
            String title = "Week " + e.getKey() + ": " + ls.get(0).getWeekTitle();
            return new Chapter(title, ls.stream().map(Lesson::getTitle).toList(), ls.stream().map(Lesson::getSlug).toList());
        }).toList();
        CourseResponse base = Mapper.course(c, null);
        return new CourseResponse(base.id(), base.title(), base.category(), base.level(), base.description(),
                base.duration(), base.durationWeeks(), base.totalLessons(), base.thumbnailUrl(), base.contentKey(),
                base.published(), null, chapters);
    }

    @Transactional
    public CourseResponse create(CourseRequest req) {
        Course c = new Course();
        c.setPublished(true);
        apply(c, req);
        courses.save(c);
        if (req.chapters() != null && !req.chapters().isEmpty()) replaceOutline(c, req.chapters());
        return Mapper.course(c, 0L);
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest req) {
        Course c = find(id);
        apply(c, req);
        if (req.chapters() != null && !req.chapters().isEmpty() && !sameOutline(id, req.chapters())) {
            if (enrollments.countByCourseId(id) > 0) {
                throw ApiException.conflict("Students are enrolled in this course, so its weeks and lessons can't be changed.");
            }
            replaceOutline(c, req.chapters());
        }
        return Mapper.course(c, enrollments.countByCourseId(id));
    }

    /**
     * Saves the week-by-week outline as lessons. Slugs follow the same rule as the frontend's slugify(),
     * which is how lesson pages find their lesson, so two lessons with the same title are refused.
     */
    private void replaceOutline(Course c, List<ChapterRequest> chapters) {
        List<Lesson> list = new ArrayList<>();
        Set<String> slugs = new HashSet<>();
        int position = 0;
        for (int w = 0; w < chapters.size(); w++) {
            ChapterRequest ch = chapters.get(w);
            String weekTitle = ch.title().trim().replaceFirst("^Week \\d+:\\s*", "");
            for (int d = 0; d < ch.lessons().size(); d++) {
                String title = ch.lessons().get(d).trim();
                String slug = slugify(title);
                if (slug.isEmpty()) throw ApiException.badRequest("Lesson \"" + title + "\" needs letters or numbers in its title.");
                if (!slugs.add(slug)) throw ApiException.badRequest("Two lessons are called \"" + title + "\". Give each lesson a different title.");
                Lesson l = new Lesson();
                l.setCourse(c);
                l.setWeekNumber(w + 1);
                l.setWeekTitle(weekTitle.isEmpty() ? "Week " + (w + 1) : weekTitle);
                l.setDayNumber(d + 1);
                l.setPosition(position++);
                l.setTitle(title);
                l.setSlug(slug);
                list.add(l);
            }
        }
        lessons.deleteByCourseId(c.getId());
        lessons.flush();
        lessons.saveAll(list);
        c.setTotalLessons(list.size());
        if (c.getDurationWeeks() < chapters.size()) c.setDurationWeeks(chapters.size());
    }

    private boolean sameOutline(Long courseId, List<ChapterRequest> chapters) {
        List<String> current = lessons.findByCourseIdOrderByPositionAsc(courseId).stream()
                .map(l -> l.getWeekNumber() + "|" + l.getWeekTitle() + "|" + l.getTitle()).toList();
        List<String> wanted = new ArrayList<>();
        for (int w = 0; w < chapters.size(); w++) {
            String weekTitle = chapters.get(w).title().trim().replaceFirst("^Week \\d+:\\s*", "");
            for (String t : chapters.get(w).lessons()) wanted.add((w + 1) + "|" + weekTitle + "|" + t.trim());
        }
        return current.equals(wanted);
    }

    /** Same as slugify() in frontend/src/data/lessons/index.js. */
    static String slugify(String title) {
        return title.toLowerCase(Locale.ROOT).replace("+", "p").replace("#", "sharp")
                .replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
    }

    /** A course with enrolled students can't be deleted (their progress and certificates point at it): unpublish it instead. */
    @Transactional
    public void delete(Long id) {
        Course c = find(id);
        if (enrollments.countByCourseId(id) > 0) {
            throw ApiException.conflict("Students are enrolled in this course. Unpublish it instead of deleting it.");
        }
        quizzes.findAllByOrderByIdAsc().stream()
                .filter(q -> q.getCourse().getId().equals(id))
                .forEach(q -> quizAttempts.deleteByQuizId(q.getId()));
        quizzes.deleteByCourseId(id);
        examQuestions.deleteByCourseId(id);
        lessons.deleteByCourseId(id);
        courses.delete(c);
    }

    public Course find(Long id) {
        return courses.findById(id).orElseThrow(() -> ApiException.notFound("Course not found."));
    }

    private void apply(Course c, CourseRequest req) {
        c.setTitle(req.title().trim());
        c.setCategory(blankToNull(req.category()));
        c.setLevel(blankToNull(req.level()));
        c.setDescription(blankToNull(req.description()));
        c.setThumbnailUrl(blankToNull(req.thumbnailUrl()));
        Integer weeks = req.durationWeeks();
        if (weeks == null && req.duration() != null) {
            Matcher m = NUMBER.matcher(req.duration());
            if (m.find()) weeks = Math.min(104, Math.max(1, Integer.parseInt(m.group(1))));
        }
        if (weeks != null) c.setDurationWeeks(weeks);
        // Seeded courses get their lesson count from their real lessons, so only new courses take the form's number.
        if (req.totalLessons() != null && lessons.countByCourseId(c.getId() == null ? -1L : c.getId()) == 0) {
            c.setTotalLessons(req.totalLessons());
        }
        if (req.published() != null) c.setPublished(req.published());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
