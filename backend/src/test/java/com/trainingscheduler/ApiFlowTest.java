package com.trainingscheduler;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.trainingscheduler.entity.ExamAttempt;
import com.trainingscheduler.entity.ExamQuestion;
import com.trainingscheduler.repository.ExamAttemptRepository;
import com.trainingscheduler.repository.ExamQuestionRepository;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Walks the main journey end to end on an in-memory H2 database: sign up, learn, pass the exam, get certified. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiFlowTest {

    @Autowired MockMvc mvc;
    @Autowired ExamQuestionRepository questions;
    @Autowired ExamAttemptRepository attempts;
    @Autowired TransactionTemplate tx;
    final JsonMapper json = JsonMapper.builder().build();

    @Test
    void publicEndpointsAndSecurity() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk());
        JsonNode list = body(mvc.perform(get("/api/courses")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(list.size()).isEqualTo(8);

        JsonNode python = call(get("/api/courses/1"), null, 200);
        assertThat(python.get("chapters").size()).isEqualTo(8);
        assertThat(python.get("totalLessons").asInt()).isEqualTo(40);

        mvc.perform(get("/api/enrollments/me")).andExpect(status().isUnauthorized());
        String student = newStudent();
        // An active sign-in can be renewed; without one there is nothing to renew.
        assertThat(call(post("/api/auth/refresh"), student, 200).get("token").asString()).isNotBlank();
        call(post("/api/auth/refresh"), null, 401);
        call(get("/api/admin/stats"), student, 403);
        call(post("/api/contact").content("{\"name\":\"A\",\"email\":\"a@b.com\",\"message\":\"Hi\"}"), null, 201);
        call(post("/api/auth/login").content("{\"email\":\"admin@test.local\",\"password\":\"wrong\"}"), null, 401);
        // There are no public demo logins any more.
        call(post("/api/auth/login").content("{\"email\":\"admin@demo.com\",\"password\":\"admin123\"}"), null, 401);
        call(post("/api/auth/login").content("{\"email\":\"student@demo.com\",\"password\":\"student123\"}"), null, 401);
    }

    @Test
    void studentPassesExamAndAdminIssuesCertificate() throws Exception {
        call(post("/api/auth/register").content("{\"fullName\":\"Test Student\",\"email\":\"t@x.com\",\"password\":\"secret1\"}"), null, 201);
        call(post("/api/auth/register").content("{\"fullName\":\"Again\",\"email\":\"T@x.com\",\"password\":\"secret1\"}"), null, 409);
        String token = login("t@x.com", "secret1");
        long courseId = 7; // SQL, 25 lessons

        // Lessons stay locked until the student enrolls.
        String firstLocked = call(get("/api/courses/" + courseId), token, 200).get("chapters").get(0).get("slugs").get(0).asString();
        call(put("/api/learning/courses/" + courseId + "/lessons/" + firstLocked + "/read"), token, 403);
        JsonNode enrolled = call(post("/api/enrollments").content("{\"courseId\":" + courseId + "}"), token, 200);
        assertThat(enrolled.get("nextLesson").get("week").asInt()).isEqualTo(1);

        call(put("/api/auth/me").content("{\"fullName\":\"Test Student\"}"), token, 200);
        call(put("/api/auth/password").content("{\"currentPassword\":\"nope\",\"newPassword\":\"secret2\"}"), token, 400);
        call(put("/api/auth/password").content("{\"currentPassword\":\"secret1\",\"newPassword\":\"secret2\"}"), token, 200);
        login("t@x.com", "secret2");
        assertThat(call(get("/api/exams/" + courseId + "/eligibility"), token, 200).get("reason").asString()).isEqualTo("lessons");
        call(post("/api/exams/" + courseId + "/attempts"), token, 403);

        JsonNode course = call(get("/api/courses/" + courseId), token, 200);
        for (JsonNode ch : course.get("chapters")) {
            for (JsonNode slug : ch.get("slugs")) {
                call(put("/api/learning/courses/" + courseId + "/lessons/" + slug.asString() + "/read"), token, 200);
            }
        }
        String firstSlug = course.get("chapters").get(0).get("slugs").get(0).asString();
        call(put("/api/learning/courses/" + courseId + "/lessons/" + firstSlug + "/bookmark"), token, 200);
        call(put("/api/learning/courses/" + courseId + "/lessons/" + firstSlug + "/note").content("{\"content\":\"remember\"}"), token, 200);
        call(post("/api/learning/courses/" + courseId + "/lessons/" + firstSlug + "/visit"), token, 204);
        JsonNode summary = call(get("/api/learning/summary"), token, 200);
        assertThat(summary.get("streak").asInt()).isEqualTo(1);
        assertThat(summary.get("stats").get("lessonsRead").asInt()).isEqualTo(25);
        assertThat(summary.get("lastLesson").get("slug").asString()).isEqualTo(firstSlug);

        assertThat(call(get("/api/exams/" + courseId + "/eligibility"), token, 200).get("eligible").asBoolean()).isTrue();
        JsonNode paper = call(post("/api/exams/" + courseId + "/attempts"), token, 200);
        long attemptId = paper.get("attemptId").asLong();
        assertThat(paper.get("questions").size()).isEqualTo(50);
        assertThat(paper.toString()).doesNotContain("answerIndex");
        // Starting again resumes the same attempt instead of using another one.
        assertThat(call(post("/api/exams/" + courseId + "/attempts"), token, 200).get("attemptId").asLong()).isEqualTo(attemptId);

        // A tab switch is recorded for the admin but is not one of the warnings that can end the exam.
        JsonNode flagged = call(post("/api/exams/attempts/" + attemptId + "/flags").content("{\"type\":\"tab\",\"label\":\"Switched tab\",\"examTime\":\"03:10\"}"), token, 200);
        assertThat(flagged.get("counted").asBoolean()).isFalse();
        assertThat(flagged.get("warnings").asInt()).isZero();

        // Work out the right answers the way a perfect student would, from the shuffled layout.
        Map<String, Integer> answers = tx.execute(s -> {
            ExamAttempt a = attempts.findById(attemptId).orElseThrow();
            Map<String, Integer> map = new HashMap<>();
            for (String part : a.getLayout().split(";")) {
                String[] bits = part.split(":");
                ExamQuestion q = questions.findById(Long.valueOf(bits[0])).orElseThrow();
                String[] perm = bits[1].split(",");
                for (int i = 0; i < perm.length; i++) {
                    if (Integer.parseInt(perm[i]) == q.getAnswerIndex()) map.put(bits[0], i);
                }
            }
            return map;
        });
        JsonNode result = call(post("/api/exams/attempts/" + attemptId + "/submit")
                .content(json.writeValueAsString(Map.of("answers", answers))), token, 200);
        assertThat(result.get("score").asInt()).isEqualTo(100);
        assertThat(result.get("passed").asBoolean()).isTrue();
        assertThat(result.get("certificateStatus").asString()).isEqualTo("PENDING");
        call(post("/api/exams/attempts/" + attemptId + "/submit").content("{\"answers\":{}}"), token, 409);

        String admin = login("admin@test.local", "admin-test-pass");
        JsonNode pending = call(get("/api/admin/certificates?status=pending"), admin, 200);
        assertThat(pending.size()).isEqualTo(1);
        assertThat(pending.get(0).get("flags").size()).isEqualTo(1);
        JsonNode issued = call(post("/api/admin/certificates/" + pending.get(0).get("id").asLong() + "/approve"), admin, 200);
        String code = issued.get("code").asString();
        assertThat(code).matches("TS-\\d{4}-0001");

        JsonNode verify = call(get("/api/certificates/verify/" + code), null, 200);
        assertThat(verify.get("studentName").asString()).isEqualTo("Test Student");
        assertThat(verify.toString()).doesNotContain("t@x.com");
        assertThat(call(get("/api/exams/" + courseId + "/eligibility"), token, 200).get("reason").asString()).isEqualTo("certified");

        // A revoke can be undone: the same certificate and code become valid again, once.
        long certId = issued.get("id").asLong();
        call(post("/api/admin/certificates/" + certId + "/revoke"), admin, 200);
        assertThat(call(get("/api/certificates/verify/" + code), null, 200).get("status").asString()).isEqualTo("REVOKED");
        JsonNode restored = call(post("/api/admin/certificates/" + certId + "/restore"), admin, 200);
        assertThat(restored.get("code").asString()).isEqualTo(code);
        assertThat(call(get("/api/certificates/verify/" + code), null, 200).get("status").asString()).isEqualTo("VALID");
        call(post("/api/admin/certificates/" + certId + "/restore"), admin, 409);

        JsonNode stats = call(get("/api/admin/stats"), admin, 200);
        assertThat(stats.get("certificatesIssued").asInt()).isEqualTo(1);
        call(get("/api/admin/reports"), admin, 200);

        // Course students: the admin sees who joined each course, with progress and certificate status.
        JsonNode joined = call(get("/api/admin/course-students"), admin, 200);
        JsonNode sqlCourse = null;
        for (JsonNode c : joined) if (c.get("courseId").asLong() == courseId) sqlCourse = c;
        assertThat(sqlCourse).isNotNull();
        assertThat(sqlCourse.get("students").size()).isEqualTo(1);
        assertThat(sqlCourse.get("students").get(0).get("email").asString()).isEqualTo("t@x.com");
        assertThat(sqlCourse.get("students").get(0).get("certificate").asString()).isEqualTo("VALID");
        call(get("/api/admin/batches"), admin, 404);

        // Contact messages: anyone can send one; the admin reads it, marks it handled, then deletes it.
        call(post("/api/contact").content("{\"name\":\"Visitor\",\"email\":\"v@x.com\",\"subject\":\"Hi\",\"message\":\"When is the next course?\"}"), null, 201);
        assertThat(call(get("/api/admin/stats"), admin, 200).get("newMessages").asInt()).isEqualTo(1);
        JsonNode inbox = call(get("/api/admin/messages"), admin, 200);
        long messageId = inbox.get(0).get("id").asLong();
        assertThat(inbox.get(0).get("handled").asBoolean()).isFalse();
        call(put("/api/admin/messages/" + messageId + "/handled").content("{\"handled\":true}"), admin, 200);
        assertThat(call(get("/api/admin/stats"), admin, 200).get("newMessages").asInt()).isZero();
        call(get("/api/admin/messages"), token, 403);
        call(delete("/api/admin/messages/" + messageId), admin, 204);
        assertThat(call(get("/api/admin/messages"), admin, 200).size()).isZero();

        // Blocking a student locks them out at once.
        long studentId = call(get("/api/auth/me"), token, 200).get("id").asLong();
        call(put("/api/admin/students/" + studentId + "/status").content("{\"status\":\"Blocked\"}"), admin, 200);
        call(get("/api/enrollments/me"), token, 403);
    }

    @Test
    void chapterQuizRoundTrip() throws Exception {
        String admin = login("admin@test.local", "admin-test-pass");
        JsonNode quiz = call(post("/api/admin/quizzes").content("""
                {"courseId":1,"type":"PRACTICE","chapter":"Week 1","timeLimitSeconds":600,"passScorePercent":50,"status":"ACTIVE",
                 "questions":[{"text":"2+2?","options":["3","4"],"correctIndex":1},{"text":"Python file?","options":[".py",".js"],"correctIndex":0}]}
                """), admin, 201);
        String student = newStudent();
        // Every built-in course comes with a seeded practice quiz: 50 questions, 120 minutes, 70% to pass.
        for (long courseId = 1; courseId <= 8; courseId++) {
            JsonNode seeded = call(get("/api/courses/" + courseId + "/quiz"), student, 200);
            assertThat(seeded.get("questions").size()).isEqualTo(50);
            assertThat(seeded.get("timeLimitSeconds").asInt()).isEqualTo(7200);
            assertThat(seeded.get("passScorePercent").asInt()).isEqualTo(70);
        }
        JsonNode forStudent = call(get("/api/courses/1/quiz"), student, 200);
        assertThat(forStudent.toString()).doesNotContain("correctIndex");
        JsonNode result = call(post("/api/quizzes/" + quiz.get("id").asLong() + "/attempts").content("{\"answers\":[1,1]}"), student, 200);
        assertThat(result.get("score").asInt()).isEqualTo(50);
        assertThat(result.get("passed").asBoolean()).isTrue();
    }

    @Test
    void adminBuildsCourseOutlineAndResetsPasswords() throws Exception {
        String admin = login("admin@test.local", "admin-test-pass");
        JsonNode created = call(post("/api/courses").content("""
                {"title":"Git Basics","category":"Programming","level":"Beginner","duration":"2 weeks","description":"Version control",
                 "chapters":[{"title":"Getting started","lessons":["What is Git?","Installing Git"]},
                             {"title":"Branches","lessons":["Creating branches","Merging C++ code"]}]}
                """), admin, 201);
        long id = created.get("id").asLong();
        assertThat(created.get("totalLessons").asInt()).isEqualTo(4);
        JsonNode detail = call(get("/api/courses/" + id), admin, 200);
        assertThat(detail.get("chapters").get(0).get("title").asString()).isEqualTo("Week 1: Getting started");
        assertThat(detail.get("chapters").get(1).get("slugs").get(1).asString()).isEqualTo("merging-cpp-code");
        call(put("/api/courses/" + id).content("""
                {"title":"Git Basics","chapters":[{"title":"Week 1","lessons":["Same","Same"]}]}
                """), admin, 400);

        // Saving the outline unchanged is allowed even with students enrolled.
        String student = newStudent();
        call(post("/api/enrollments").content("{\"courseId\":" + id + "}"), student, 200);
        call(put("/api/courses/" + id).content("""
                {"title":"Git Basics 101","chapters":[{"title":"Week 1: Getting started","lessons":["What is Git?","Installing Git"]},
                 {"title":"Branches","lessons":["Creating branches","Merging C++ code"]}]}
                """), admin, 200);
        call(put("/api/courses/" + id).content("""
                {"title":"Git Basics 101","chapters":[{"title":"Only week","lessons":["New lesson"]}]}
                """), admin, 409);

        // Hiding the course: gone from the catalogue, still open to the enrolled student.
        call(put("/api/courses/" + id).content("{\"title\":\"Git Basics 101\",\"published\":false}"), admin, 200);
        call(get("/api/courses/" + id), null, 404);
        call(get("/api/courses/" + id), student, 200);
        assertThat(call(get("/api/courses"), null, 200).toString()).doesNotContain("Git Basics 101");

        // Admin password reset for a student.
        call(post("/api/auth/register").content("{\"fullName\":\"Forgetful\",\"email\":\"f@x.com\",\"password\":\"first1\"}"), null, 201);
        long fid = 0;
        for (JsonNode s : call(get("/api/admin/students"), admin, 200)) if (s.get("email").asString().equals("f@x.com")) fid = s.get("id").asLong();
        call(put("/api/admin/students/" + fid + "/password").content("{\"newPassword\":\"reset99\"}"), admin, 204);
        login("f@x.com", "reset99");
    }

    @Test
    void fiveWrongPasswordsPauseSignIn() throws Exception {
        call(post("/api/auth/register").content("{\"fullName\":\"Guess Me\",\"email\":\"guess@x.com\",\"password\":\"secret1\"}"), null, 201);
        String wrong = "{\"email\":\"guess@x.com\",\"password\":\"nope\"}";
        for (int i = 0; i < 5; i++) call(post("/api/auth/login").content(wrong), null, 401);
        // Locked now, even with the right password; other accounts are unaffected.
        JsonNode locked = call(post("/api/auth/login").content("{\"email\":\"GUESS@x.com\",\"password\":\"secret1\"}"), null, 429);
        assertThat(locked.get("message").asString()).contains("wait 5 minutes");
        login("admin@test.local", "admin-test-pass");
    }

    @Test
    void threeWarningsEndTheExamAsAFailedAttempt() throws Exception {
        String token = studentReadyForExam("warn@x.com", 1);
        JsonNode paper = call(post("/api/exams/1/attempts"), token, 200);
        long attemptId = paper.get("attemptId").asLong();
        assertThat(paper.get("maxWarnings").asInt()).isEqualTo(3);

        JsonNode r = flag(token, attemptId, "fullscreen");
        assertThat(r.get("counted").asBoolean()).isTrue();
        assertThat(r.get("warnings").asInt()).isEqualTo(1);
        assertThat(flag(token, attemptId, "speaking").get("warnings").asInt()).isEqualTo(1);   // recorded, not a warning
        assertThat(flag(token, attemptId, "headset").get("terminated").asBoolean()).isFalse();
        r = flag(token, attemptId, "phone");
        assertThat(r.get("warnings").asInt()).isEqualTo(3);
        assertThat(r.get("terminated").asBoolean()).isTrue();

        // The answers are thrown away: no marks, no certificate, and the attempt is used up.
        call(post("/api/exams/attempts/" + attemptId + "/submit")
                .content(json.writeValueAsString(Map.of("answers", rightAnswers(attemptId)))), token, 409);
        tx.executeWithoutResult(s -> {
            ExamAttempt a = attempts.findById(attemptId).orElseThrow();
            assertThat(a.isTerminated()).isTrue();
            assertThat(a.isPassed()).isFalse();
            assertThat(a.getScore()).isZero();
        });
        assertThat(call(get("/api/certificates/me"), token, 200).size()).isZero();
        JsonNode eligibility = call(get("/api/exams/1/eligibility"), token, 200);
        assertThat(eligibility.get("attemptsUsed").asInt()).isEqualTo(1);
        assertThat(call(post("/api/exams/1/attempts"), token, 200).get("attemptId").asLong()).isNotEqualTo(attemptId);
    }

    @Test
    void rejectedCertificateRequestCanBeReopened() throws Exception {
        String token = studentReadyForExam("reopen@x.com", 2);
        long attemptId = call(post("/api/exams/2/attempts"), token, 200).get("attemptId").asLong();
        call(post("/api/exams/attempts/" + attemptId + "/submit")
                .content(json.writeValueAsString(Map.of("answers", rightAnswers(attemptId)))), token, 200);

        String admin = login("admin@test.local", "admin-test-pass");
        long certId = -1;
        for (JsonNode c : call(get("/api/admin/certificates?status=pending"), admin, 200)) {
            if (c.toString().contains("reopen@x.com")) certId = c.get("id").asLong();
        }
        assertThat(certId).isPositive();
        call(post("/api/admin/certificates/" + certId + "/reopen"), admin, 409);   // only a rejected request can be reopened
        assertThat(call(post("/api/admin/certificates/" + certId + "/reject"), admin, 200).get("status").asString()).isEqualTo("REJECTED");
        assertThat(call(post("/api/admin/certificates/" + certId + "/reopen"), admin, 200).get("status").asString()).isEqualTo("PENDING");
        call(post("/api/admin/certificates/" + certId + "/reopen"), admin, 409);   // already waiting again
        // Leave it rejected so the other tests' certificate counts are unaffected.
        call(post("/api/admin/certificates/" + certId + "/reject"), admin, 200);
    }

    /** Registers a student, enrolls them and marks every lesson read, so the exam is open to them. */
    private String studentReadyForExam(String email, long courseId) throws Exception {
        call(post("/api/auth/register").content("{\"fullName\":\"Exam Taker\",\"email\":\"" + email + "\",\"password\":\"secret1\"}"), null, 201);
        String token = login(email, "secret1");
        call(post("/api/enrollments").content("{\"courseId\":" + courseId + "}"), token, 200);
        JsonNode course = call(get("/api/courses/" + courseId), token, 200);
        for (JsonNode ch : course.get("chapters")) {
            for (JsonNode slug : ch.get("slugs")) {
                call(put("/api/learning/courses/" + courseId + "/lessons/" + slug.asString() + "/read"), token, 200);
            }
        }
        return token;
    }

    private JsonNode flag(String token, long attemptId, String type) throws Exception {
        return call(post("/api/exams/attempts/" + attemptId + "/flags")
                .content("{\"type\":\"" + type + "\",\"label\":\"" + type + "\",\"examTime\":\"01:00\"}"), token, 200);
    }

    /** The right answer for every question, worked out from the attempt's shuffled layout. */
    private Map<String, Integer> rightAnswers(long attemptId) {
        return tx.execute(s -> {
            ExamAttempt a = attempts.findById(attemptId).orElseThrow();
            Map<String, Integer> map = new HashMap<>();
            for (String part : a.getLayout().split(";")) {
                String[] bits = part.split(":");
                ExamQuestion q = questions.findById(Long.valueOf(bits[0])).orElseThrow();
                String[] perm = bits[1].split(",");
                for (int i = 0; i < perm.length; i++) {
                    if (Integer.parseInt(perm[i]) == q.getAnswerIndex()) map.put(bits[0], i);
                }
            }
            return map;
        });
    }

    private static int studentCount = 0;

    /** Registers a fresh student and returns their token. */
    private String newStudent() throws Exception {
        String email = "student" + (++studentCount) + "-" + System.nanoTime() + "@x.com";
        call(post("/api/auth/register").content("{\"fullName\":\"New Student\",\"email\":\"" + email + "\",\"password\":\"secret1\"}"), null, 201);
        return login(email, "secret1");
    }

    private String login(String email, String password) throws Exception {
        return call(post("/api/auth/login").content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"), null, 200)
                .get("token").asString();
    }

    private JsonNode call(MockHttpServletRequestBuilder req, String token, int expected) throws Exception {
        req.contentType(MediaType.APPLICATION_JSON);
        if (token != null) req.header("Authorization", "Bearer " + token);
        String text = mvc.perform(req).andExpect(status().is(expected)).andReturn().getResponse().getContentAsString();
        return text.isBlank() ? json.createObjectNode() : body(text);
    }

    private JsonNode body(String text) {
        return json.readTree(text);
    }
}
