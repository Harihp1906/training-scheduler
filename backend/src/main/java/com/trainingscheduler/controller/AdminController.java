package com.trainingscheduler.controller;

import com.trainingscheduler.dto.AdminDtos.*;
import com.trainingscheduler.dto.CertificateDtos.CertificateResponse;
import com.trainingscheduler.dto.QuizDtos.QuizRequest;
import com.trainingscheduler.dto.QuizDtos.QuizResponse;
import com.trainingscheduler.security.CurrentUser;
import com.trainingscheduler.service.AdminService;
import com.trainingscheduler.service.CertificateService;
import com.trainingscheduler.service.ContactService;
import com.trainingscheduler.service.QuizService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Everything under /api/admin needs the ADMIN role (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;
    private final CertificateService certificates;
    private final ContactService contact;
    private final QuizService quizzes;
    private final CurrentUser currentUser;

    public AdminController(AdminService admin, CertificateService certificates, ContactService contact,
                           QuizService quizzes, CurrentUser currentUser) {
        this.admin = admin;
        this.certificates = certificates;
        this.contact = contact;
        this.quizzes = quizzes;
        this.currentUser = currentUser;
    }

    // ---- dashboard, students, reports ----

    @GetMapping("/stats")
    public StatsResponse stats() { return admin.stats(); }

    @GetMapping("/students")
    public List<StudentRow> students() { return admin.students(); }

    @GetMapping("/students/recent")
    public List<RecentStudent> recent() { return admin.recent(); }

    @PutMapping("/students/{id}/status")
    public StudentRow setStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        return admin.setStatus(id, req.status());
    }

    @PutMapping("/students/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest req) {
        admin.resetPassword(id, req.newPassword());
    }

    /** Every course with the students who joined it. */
    @GetMapping("/course-students")
    public List<CourseStudents> courseStudents() { return admin.courseStudents(); }

    // ---- contact messages ----

    @GetMapping("/messages")
    public List<ContactMessageView> messages() { return contact.list(); }

    @PutMapping("/messages/{id}/handled")
    public ContactMessageView setHandled(@PathVariable Long id, @RequestBody HandledRequest req) {
        return contact.setHandled(id, req.handled());
    }

    @DeleteMapping("/messages/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMessage(@PathVariable Long id) { contact.delete(id); }

    @GetMapping("/reports")
    public ReportResponse reports() { return admin.reports(); }

    // ---- certificates ----

    @GetMapping("/certificates")
    public List<CertificateResponse> certificates(@RequestParam(required = false) String status) {
        return certificates.adminList(status);
    }

    @PostMapping("/certificates/{id}/approve")
    public CertificateResponse approve(@PathVariable Long id) { return certificates.approve(currentUser.get(), id); }

    @PostMapping("/certificates/{id}/reject")
    public CertificateResponse reject(@PathVariable Long id) { return certificates.reject(currentUser.get(), id); }

    @PostMapping("/certificates/{id}/revoke")
    public CertificateResponse revoke(@PathVariable Long id) { return certificates.revoke(currentUser.get(), id); }

    @PostMapping("/certificates/{id}/reopen")
    public CertificateResponse reopen(@PathVariable Long id) { return certificates.reopen(currentUser.get(), id); }

    @PostMapping("/certificates/{id}/restore")
    public CertificateResponse restore(@PathVariable Long id) { return certificates.restore(currentUser.get(), id); }

    // ---- chapter quizzes ----

    @GetMapping("/quizzes")
    public List<QuizResponse> quizzes() { return quizzes.adminList(); }

    @PostMapping("/quizzes")
    @ResponseStatus(HttpStatus.CREATED)
    public QuizResponse createQuiz(@Valid @RequestBody QuizRequest req) { return quizzes.create(req); }

    @PutMapping("/quizzes/{id}")
    public QuizResponse updateQuiz(@PathVariable Long id, @Valid @RequestBody QuizRequest req) { return quizzes.update(id, req); }

    @DeleteMapping("/quizzes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuiz(@PathVariable Long id) { quizzes.delete(id); }
}
