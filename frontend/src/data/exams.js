// Final exam rules, shown before a student signs in. The real values come from the backend
// (GET /api/exams/{courseId}/eligibility), and the question bank lives only on the server
// (backend/src/main/resources/seed/exam-questions.json), so answers never reach the browser.
export const EXAM_RULES = { passPercent: 70, maxAttempts: 3, questionCount: 50, timeLimitMinutes: 60 };
