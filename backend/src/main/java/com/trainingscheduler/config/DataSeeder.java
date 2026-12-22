package com.trainingscheduler.config;

import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.ExamQuestion;
import com.trainingscheduler.entity.Lesson;
import com.trainingscheduler.entity.Quiz;
import com.trainingscheduler.entity.QuizQuestion;
import com.trainingscheduler.repository.CourseRepository;
import com.trainingscheduler.repository.ExamQuestionRepository;
import com.trainingscheduler.repository.LessonRepository;
import com.trainingscheduler.repository.QuizRepository;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * Fills an empty database with the 8 courses, their lessons and the final-exam question bank
 * (from src/main/resources/seed), adds a 50-question practice quiz to each built-in course when
 * there are no quizzes yet. Accounts are set up by AdminAccountSetup.
 * It never changes data that is already there.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    /** Which folder of lesson files (frontend/public/lessons/<key>) belongs to each seed course id. */
    private static final Map<Integer, String> CONTENT_KEYS = Map.of(
            1, "python", 2, "c", 3, "java", 4, "cpp", 5, "web", 6, "react", 7, "sql", 8, "data");

    record SeedLesson(int day, String title, String slug) {}
    record SeedWeek(int number, String title, List<SeedLesson> lessons) {}
    record SeedCourse(int id, String title, String category, String level, String description, int durationWeeks, List<SeedWeek> weeks) {}
    record SeedQuestion(String text, List<String> options, int answer) {}

    private final CourseRepository courses;
    private final LessonRepository lessons;
    private final ExamQuestionRepository questions;
    private final QuizRepository quizzes;
    private final JsonMapper json = JsonMapper.builder().build();

    public DataSeeder(CourseRepository courses, LessonRepository lessons, ExamQuestionRepository questions,
                      QuizRepository quizzes) {
        this.courses = courses;
        this.lessons = lessons;
        this.questions = questions;
        this.quizzes = quizzes;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        if (courses.count() == 0) seedCourses();
        if (quizzes.count() == 0) seedQuizzes();
    }

    private void seedCourses() throws IOException {
        List<SeedCourse> seed = read("seed/courses.json", new TypeReference<>() {});
        Map<String, List<SeedQuestion>> bank = read("seed/exam-questions.json", new TypeReference<>() {});
        Map<Integer, Course> byId = new HashMap<>();
        int lessonTotal = 0;

        for (SeedCourse sc : seed) {
            Course c = new Course();
            c.setTitle(sc.title());
            c.setCategory(sc.category());
            c.setLevel(sc.level());
            c.setDescription(sc.description());
            c.setDurationWeeks(sc.durationWeeks());
            c.setContentKey(CONTENT_KEYS.get(sc.id()));
            c.setPublished(true);
            int count = sc.weeks().stream().mapToInt(w -> w.lessons().size()).sum();
            c.setTotalLessons(count);
            courses.save(c);
            byId.put(sc.id(), c);

            List<Lesson> list = new ArrayList<>();
            int position = 0;
            for (SeedWeek w : sc.weeks()) {
                for (SeedLesson sl : w.lessons()) {
                    Lesson l = new Lesson();
                    l.setCourse(c);
                    l.setWeekNumber(w.number());
                    l.setWeekTitle(w.title());
                    l.setDayNumber(sl.day());
                    l.setPosition(position++);
                    l.setTitle(sl.title());
                    l.setSlug(sl.slug());
                    list.add(l);
                }
            }
            lessons.saveAll(list);
            lessonTotal += list.size();
        }

        int questionTotal = 0;
        for (var entry : bank.entrySet()) {
            Course c = byId.get(Integer.valueOf(entry.getKey()));
            if (c == null) continue;
            List<ExamQuestion> list = new ArrayList<>();
            for (SeedQuestion sq : entry.getValue()) {
                ExamQuestion q = new ExamQuestion();
                q.setCourse(c);
                q.setText(sq.text());
                q.setOptions(new ArrayList<>(sq.options()));
                q.setAnswerIndex(sq.answer());
                list.add(q);
            }
            questions.saveAll(list);
            questionTotal += list.size();
        }
        log.info("Seeded {} courses, {} lessons and {} exam questions.", seed.size(), lessonTotal, questionTotal);
    }

    /** One practice quiz per built-in course: 50 questions, 120 minutes for the whole quiz, 70% to pass. */
    private void seedQuizzes() throws IOException {
        Map<String, List<SeedQuestion>> bank = read("seed/quizzes.json", new TypeReference<>() {});
        int made = 0;
        for (Course c : courses.findAll()) {
            List<SeedQuestion> list = c.getContentKey() == null ? null : bank.get(c.getContentKey());
            if (list == null || list.isEmpty()) continue;
            Quiz q = new Quiz();
            q.setCourse(c);
            q.setType("PRACTICE");
            q.setChapter(c.getTitle() + " practice quiz");
            q.setTimeLimitSeconds(120 * 60);
            q.setPassScorePercent(70);
            q.setStatus("ACTIVE");
            int position = 0;
            for (SeedQuestion sq : list) {
                QuizQuestion qq = new QuizQuestion();
                qq.setQuiz(q);
                qq.setPosition(position++);
                qq.setText(sq.text());
                qq.setOptions(new ArrayList<>(sq.options()));
                qq.setCorrectIndex(sq.answer());
                q.getQuestions().add(qq);
            }
            quizzes.save(q);
            made++;
        }
        if (made > 0) log.info("Seeded {} practice quizzes.", made);
    }

    private <T> T read(String path, TypeReference<T> type) throws IOException {
        try (InputStream in = new ClassPathResource(path).getInputStream()) {
            return json.readValue(in, type);
        }
    }
}
