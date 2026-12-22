// Calls for the signed-in student's learning: courses, progress, bookmarks, notes and the dashboard.
// Lessons are addressed by course id and lesson slug.
import { api } from '../utils/api';

const lessonPath = (courseId, slug) => `/api/learning/courses/${courseId}/lessons/${encodeURIComponent(slug)}`;

export const getCourse = (id) => api(`/api/courses/${id}`);
export const getMyEnrollments = () => api('/api/enrollments/me');
export const enroll = (courseId) => api('/api/enrollments', { method: 'POST', body: { courseId: Number(courseId) } });

export const getSummary = () => api('/api/learning/summary');
export const getBookmarks = () => api('/api/learning/bookmarks');
export const getProgress = (courseId) => api(`/api/learning/courses/${courseId}/progress`);

export const getLessonState = (courseId, slug) => api(lessonPath(courseId, slug));
export const recordVisit = (courseId, slug) => api(`${lessonPath(courseId, slug)}/visit`, { method: 'POST' });
export const setRead = (courseId, slug, read) => api(`${lessonPath(courseId, slug)}/read`, { method: read ? 'PUT' : 'DELETE' });
export const setBookmark = (courseId, slug, on) => api(`${lessonPath(courseId, slug)}/bookmark`, { method: on ? 'PUT' : 'DELETE' });
export const saveNote = (courseId, slug, content) => api(`${lessonPath(courseId, slug)}/note`, { method: 'PUT', body: { content } });
