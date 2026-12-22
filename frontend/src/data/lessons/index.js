// Text lessons live in public/lessons/<course>/week-N.md, one file per week.
// Inside a file each lesson starts with a line:  === Lesson title ===
// The title must match the lesson title stored in the backend (and in sampleCourses.js).

const FILES = { 1: 'python', 2: 'c', 3: 'java', 4: 'cpp', 5: 'web', 6: 'react', 7: 'sql', 8: 'data' };
const cache = {};

export const slugify = (title) =>
  title.toLowerCase().replace(/\+/g, 'p').replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Flattens chapters into one ordered list so pages can find previous/next lessons.
export function flattenLessons(chapters = []) {
  const list = [];
  chapters.forEach((chapter, ci) =>
    chapter.lessons.forEach((title, li) => list.push({ title, slug: slugify(title), chapter: chapter.title, chapterIndex: ci, day: li + 1 }))
  );
  return list;
}

function splitLessons(text) {
  const map = {};
  let current = null;
  let inCode = false;   // "=== x ===" inside a code block is example output, not a lesson title
  text.replace(/\r\n/g, '\n').split('\n').forEach((line) => {
    if (line.startsWith('```')) inCode = !inCode;
    const m = !inCode && line.match(/^=== (.+) ===$/);
    if (m) { current = m[1].trim(); map[current] = []; }
    else if (current) map[current].push(line);
  });
  Object.keys(map).forEach((k) => { map[k] = map[k].join('\n'); });
  return map;
}

function loadWeek(file, n) {
  const key = `${file}/week-${n}`;
  if (!cache[key]) {
    cache[key] = fetch(`${process.env.PUBLIC_URL}/lessons/${key}.md`)
      .then((res) => (res.ok ? res.text() : ''))
      // the dev server answers unknown paths with index.html
      .then((text) => (text.trimStart().startsWith('<') ? {} : splitLessons(text)))
      .catch(() => { delete cache[key]; return {}; });
  }
  return cache[key];
}

// Folder of lesson files for a course: the backend's contentKey, or the built-in one for the 8 seed courses.
export const contentKeyFor = (course) => course?.contentKey || FILES[course?.id] || null;

// Resolves to { [lessonTitle]: markdownText } for every week of the course.
export function loadCourseLessons(course, weekCount) {
  const file = contentKeyFor(course);
  if (!file || !weekCount) return Promise.resolve({});
  const weeks = Array.from({ length: weekCount }, (_, i) => loadWeek(file, i + 1));
  return Promise.all(weeks).then((maps) => Object.assign({}, ...maps));
}
