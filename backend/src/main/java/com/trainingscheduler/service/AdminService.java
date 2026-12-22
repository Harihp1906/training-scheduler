package com.trainingscheduler.service;

import com.trainingscheduler.dto.AdminDtos.CourseStudent;
import com.trainingscheduler.dto.AdminDtos.CourseStudents;
import com.trainingscheduler.dto.AdminDtos.ExamStat;
import com.trainingscheduler.dto.AdminDtos.RecentStudent;
import com.trainingscheduler.dto.AdminDtos.ReportResponse;
import com.trainingscheduler.dto.AdminDtos.StatsResponse;
import com.trainingscheduler.dto.AdminDtos.StudentRow;
import com.trainingscheduler.dto.AdminDtos.TopCourse;
import com.trainingscheduler.entity.AttemptStatus;
import com.trainingscheduler.entity.CertificateStatus;
import com.trainingscheduler.entity.Course;
import com.trainingscheduler.entity.Enrollment;
import com.trainingscheduler.entity.Role;
import com.trainingscheduler.entity.User;
import com.trainingscheduler.entity.UserStatus;
import com.trainingscheduler.exception.ApiException;
import com.trainingscheduler.repository.CertificateRepository;
import com.trainingscheduler.repository.ContactMessageRepository;
import com.trainingscheduler.repository.CourseRepository;
import com.trainingscheduler.repository.EnrollmentRepository;
import com.trainingscheduler.repository.ExamAttemptRepository;
import com.trainingscheduler.repository.UserRepository;
import java.util.Comparator;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository users;
    private final CourseRepository courses;
    private final EnrollmentRepository enrollments;
    private final CertificateRepository certificates;
    private final ExamAttemptRepository attempts;
    private final LearningService learning;
    private final PasswordEncoder passwordEncoder;
    private final ContactMessageRepository messages;

    public AdminService(UserRepository users, CourseRepository courses, EnrollmentRepository enrollments,
                        CertificateRepository certificates, ExamAttemptRepository attempts, LearningService learning,
                        PasswordEncoder passwordEncoder, ContactMessageRepository messages) {
        this.messages = messages;
        this.passwordEncoder = passwordEncoder;
        this.users = users;
        this.courses = courses;
        this.enrollments = enrollments;
        this.certificates = certificates;
        this.attempts = attempts;
        this.learning = learning;
    }

    @Transactional(readOnly = true)
    public StatsResponse stats() {
        return new StatsResponse(users.countByRole(Role.STUDENT), courses.count(),
                certificates.countByStatus(CertificateStatus.VALID), attempts.countByStatus(AttemptStatus.IN_PROGRESS),
                certificates.countByStatus(CertificateStatus.PENDING), messages.countNew());
    }

    @Transactional(readOnly = true)
    public List<StudentRow> students() {
        return users.findByRoleOrderByCreatedAtDesc(Role.STUDENT).stream().map(this::row).toList();
    }

    /** The latest enrollments, newest first, for the dashboard table. */
    @Transactional(readOnly = true)
    public List<RecentStudent> recent() {
        return enrollments.findAllByOrderByEnrolledAtDesc().stream()
                .filter(e -> e.getUser().getRole() == Role.STUDENT)
                .limit(8)
                .map(e -> new RecentStudent(e.getUser().getId(), e.getUser().getFullName(), e.getUser().getEmail(),
                        e.getCourse().getTitle(), learning.progressPercent(e), statusLabel(e.getUser())))
                .toList();
    }

    /** Every course, oldest first, with its students newest first; the certificate is the student's latest request for it. */
    @Transactional(readOnly = true)
    public List<CourseStudents> courseStudents() {
        return courses.findAllByOrderByIdAsc().stream().map(c -> new CourseStudents(c.getId(), c.getTitle(),
                enrollments.findByCourseId(c.getId()).stream()
                        .filter(e -> e.getUser().getRole() == Role.STUDENT)
                        .sorted(Comparator.comparing(Enrollment::getEnrolledAt).reversed())
                        .map(e -> new CourseStudent(e.getUser().getId(), e.getUser().getFullName(), e.getUser().getEmail(),
                                e.getEnrolledAt(), e.getLastVisitedAt(), learning.progressPercent(e), statusLabel(e.getUser()),
                                certificates.findFirstByUserIdAndCourseIdOrderByRequestedAtDesc(e.getUser().getId(), c.getId())
                                        .map(x -> x.getStatus().name()).orElse(null)))
                        .toList()))
                .toList();
    }

    @Transactional
    public StudentRow setStatus(Long id, String status) {
        User u = users.findById(id).filter(x -> x.getRole() == Role.STUDENT)
                .orElseThrow(() -> ApiException.notFound("Student not found."));
        u.setStatus(switch (status.trim().toUpperCase()) {
            case "ACTIVE" -> UserStatus.ACTIVE;
            case "BLOCKED" -> UserStatus.BLOCKED;
            default -> throw ApiException.badRequest("Status must be Active or Blocked.");
        });
        return row(u);
    }

    /** For a student who forgot their password: the admin sets a new one and tells them. */
    @Transactional
    public void resetPassword(Long id, String newPassword) {
        User u = users.findById(id).filter(x -> x.getRole() == Role.STUDENT)
                .orElseThrow(() -> ApiException.notFound("Student not found."));
        u.setPasswordHash(passwordEncoder.encode(newPassword));
    }

    @Transactional(readOnly = true)
    public ReportResponse reports() {
        List<Course> all = courses.findAllByOrderByIdAsc();
        long completed = 0;
        List<TopCourse> top = new java.util.ArrayList<>();
        List<ExamStat> exams = new java.util.ArrayList<>();
        for (Course c : all) {
            List<Enrollment> es = enrollments.findByCourseId(c.getId());
            long done = es.stream().filter(e -> learning.progressPercent(e) >= 100).count();
            completed += done;
            top.add(new TopCourse(c.getTitle(), es.size(), Mapper.percent(done, es.size())));

            long total = attempts.countByCourseIdAndStatus(c.getId(), AttemptStatus.SUBMITTED);
            if (total > 0) {
                long passed = attempts.countByCourseIdAndStatusAndPassedTrue(c.getId(), AttemptStatus.SUBMITTED);
                exams.add(new ExamStat(c.getTitle(), total, passed, total - passed, Mapper.percent(passed, total)));
            }
        }
        top.sort(Comparator.comparingLong(TopCourse::students).reversed());
        return new ReportResponse(users.countByRole(Role.STUDENT), completed,
                certificates.countByStatus(CertificateStatus.VALID), top.stream().limit(5).toList(), exams);
    }

    private StudentRow row(User u) {
        List<Enrollment> es = enrollments.findByUserId(u.getId());
        int avg = es.isEmpty() ? 0 : (int) Math.round(es.stream().mapToInt(learning::progressPercent).average().orElse(0));
        return new StudentRow(u.getId(), u.getFullName(), u.getEmail(), es.size(), avg,
                certificates.countByUserIdAndStatus(u.getId(), CertificateStatus.VALID), statusLabel(u));
    }

    private static String statusLabel(User u) {
        return u.getStatus() == UserStatus.BLOCKED ? "Blocked" : "Active";
    }
}
