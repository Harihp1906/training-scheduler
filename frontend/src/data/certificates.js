// Final exam and certificate calls. The server picks the questions, grades the answers
// and issues certificates; nothing about the result is decided in the browser.
import { api } from '../utils/api';

export const gradeFor = (score) => (score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : 'F');

// Backend certificate -> the shape the pages use.
export const toCertificate = (c) => c && ({
  id: c.id,
  certificateCode: c.code,
  status: c.status,
  courseId: c.courseId,
  courseName: c.courseTitle,
  studentName: c.studentName,
  studentEmail: c.studentEmail,
  score: c.score,
  grade: c.grade,
  requestedAt: c.requestedAt,
  issuedAt: c.issuedAt,
  reviewedAt: c.reviewedAt,
  flagCount: c.flagCount ?? 0,
  flags: (c.flags || []).map((f) => ({ ...f, at: f.occurredAt })),
});

// { eligible, reason: null|'enroll'|'certified'|'pending'|'lessons'|'attempts', lessonsRead, totalLessons,
//   attemptsUsed, attemptsLeft, maxAttempts, questionCount, timeLimitMinutes, passPercent, inProgressAttemptId, certificate }
export const getEligibility = async (courseId) => {
  const e = await api(`/api/exams/${courseId}/eligibility`);
  return { ...e, certificate: toCertificate(e.certificate) };
};

export const startExam = (courseId) => api(`/api/exams/${courseId}/attempts`, { method: 'POST' });
export const sendFlag = (attemptId, flag) =>
  api(`/api/exams/attempts/${attemptId}/flags`, { method: 'POST', body: { type: flag.type, label: flag.label, examTime: flag.examTime } });
export const submitExam = (attemptId, answers) => api(`/api/exams/attempts/${attemptId}/submit`, { method: 'POST', body: { answers } });

export const getMyCertificates = async () => (await api('/api/certificates/me')).map(toCertificate);
export const getCertificate = async (idOrCode) => toCertificate(await api(`/api/certificates/${encodeURIComponent(idOrCode)}`));
export const verifyCertificate = (code) => api(`/api/certificates/verify/${encodeURIComponent(code.trim())}`);

// Admin
export const getAllCertificates = async () => (await api('/api/admin/certificates')).map(toCertificate);
export const approveCertificate = async (id) => toCertificate(await api(`/api/admin/certificates/${id}/approve`, { method: 'POST' }));
export const rejectCertificate = async (id) => toCertificate(await api(`/api/admin/certificates/${id}/reject`, { method: 'POST' }));
export const revokeCertificate = async (id) => toCertificate(await api(`/api/admin/certificates/${id}/revoke`, { method: 'POST' }));
