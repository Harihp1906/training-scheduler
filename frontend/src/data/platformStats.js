import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { EXAM_RULES } from './exams';
import sampleCourses from './sampleCourses';

// Real figures for the Home and About pages: course and lesson counts come from the server,
// the exam numbers from the exam rules. Until the server answers, the bundled course list is used.
const countLessons = (courses) => courses.reduce((sum, c) => sum + (c.totalLessons || 0), 0);

export const usePlatformStats = () => {
  const [courses, setCourses] = useState(sampleCourses);

  useEffect(() => {
    let alive = true;
    apiFetch('/api/courses')
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => { if (alive && Array.isArray(data) && data.length > 0) setCourses(data); })
      .catch(() => { /* keep the bundled list */ });
    return () => { alive = false; };
  }, []);

  return {
    courses,
    stats: [
      { end: courses.length, suffix: '', label: 'Courses Available' },
      { end: countLessons(courses), suffix: '+', label: 'Lessons to Read' },
      { end: EXAM_RULES.questionCount, suffix: '', label: 'Questions per Final Exam' },
      { end: EXAM_RULES.passPercent, suffix: '%', label: 'Score to Get Certified' },
    ],
  };
};
