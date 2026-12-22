import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { flattenLessons, loadCourseLessons } from '../../data/lessons';
import LessonContent from '../../components/student/LessonContent.jsx';
import CourseEmblem from '../../components/student/CourseEmblem.jsx';
import { getCourseCover } from '../../data/courseCovers';
import {
  getCourse, getProgress, getMyEnrollments, getLessonState, recordVisit, setRead, setBookmark, saveNote,
} from '../../data/learning';
import { useToast } from '../../components/common/Toast.jsx';
import { getUser, isAdmin } from '../../utils/auth';
import { ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/student/Lesson.css';

const Lesson = () => {
  const { id, slug } = useParams();
  const showToast = useToast();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loadError, setLoadError] = useState('');
  const lessons = useMemo(() => flattenLessons(course?.chapters), [course]);
  const [done, setDone] = useState(() => new Set());
  const [menuOpen, setMenuOpen] = useState(false);
  const [texts, setTexts] = useState(null);
  const [query, setQuery] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(true);
  const noteFor = useRef(null);

  const index = lessons.findIndex((l) => l.slug === slug);
  const lesson = lessons[index];

  // Course outline and the lessons already read, from the backend.
  useEffect(() => {
    let alive = true;
    setCourse(null);
    setLoadError('');
    const student = !isAdmin(getUser());
    Promise.all([getCourse(id), getProgress(id), student ? getMyEnrollments() : Promise.resolve(null)])
      .then(([c, p, enrolled]) => {
        if (!alive) return;
        // Lessons open only after enrolling: send the student back to the course page to enroll.
        if (enrolled && !enrolled.some((e) => String(e.course.id) === String(id))) {
          showToast('Enroll in this course to open its lessons. It is free.', 'error');
          navigate(`/course/${id}`, { replace: true });
          return;
        }
        setCourse(c);
        setDone(new Set(p.readSlugs));
      })
      .catch((e) => { if (alive) setLoadError(e.message); });
    return () => { alive = false; };
  }, [id, navigate, showToast]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMenuOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!course) return undefined;
    let alive = true;
    setTexts(null);
    loadCourseLessons(course, course.chapters?.length).then((t) => { if (alive) setTexts(t); });
    return () => { alive = false; };
  }, [course]);

  // Remember this lesson for "Resume", and load its bookmark and note.
  useEffect(() => {
    if (!course || !lesson) return undefined;
    let alive = true;
    noteFor.current = null;
    recordVisit(course.id, lesson.slug).catch(() => {});
    getLessonState(course.id, lesson.slug)
      .then((state) => {
        if (!alive) return;
        setBookmarked(state.bookmarked);
        setNote(state.note || '');
        setNoteSaved(true);
        noteFor.current = lesson.slug;
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [course, lesson]);

  // Notes save themselves a moment after typing stops.
  useEffect(() => {
    if (noteSaved || !course || !lesson || noteFor.current !== lesson.slug) return undefined;
    const t = setTimeout(() => {
      saveNote(course.id, lesson.slug, note)
        .then(() => setNoteSaved(true))
        .catch((e) => showToast(`Note not saved: ${e.message}`, 'error'));
    }, 600);
    return () => clearTimeout(t);
  }, [note, noteSaved, course, lesson, showToast]);

  if (loadError) return <div className="lesson-missing"><ErrorState text={loadError} onRetry={() => window.location.reload()} /></div>;
  if (!course) return <div className="lesson-missing"><LoadingState label="Loading lesson..." /></div>;
  if (!lessons.length) return <div className="lesson-missing">This course has no lessons yet. <Link to={`/course/${id}`}>Back to course</Link></div>;
  if (!slug || !lesson) return <Navigate to={`/course/${id}/learn/${lessons[0].slug}`} replace />;

  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const text = texts?.[lesson.title];
  const percent = Math.round((done.size / lessons.length) * 100);
  const isDone = done.has(lesson.slug);
  const cover = getCourseCover(course);

  // Pressing Next marks the lesson as read. The request keeps going after the page changes.
  const markDone = () => {
    if (done.has(lesson.slug)) return;
    setDone(new Set(done).add(lesson.slug));
    setRead(course.id, lesson.slug, true).catch((e) => showToast(`Progress not saved: ${e.message}`, 'error'));
  };
  // The last lesson leads to the exam, which checks progress, so wait until it is saved.
  const finishCourse = async (e) => {
    e.preventDefault();
    if (!done.has(lesson.slug)) {
      try {
        await setRead(course.id, lesson.slug, true);
        setDone(new Set(done).add(lesson.slug));
      } catch (err) {
        showToast(`Progress not saved: ${err.message}`, 'error');
        return;
      }
    }
    navigate(`/exam/instructions/${id}`);
  };
  const toggleDone = () => {
    const wasDone = done.has(lesson.slug);
    const n = new Set(done);
    if (wasDone) n.delete(lesson.slug); else n.add(lesson.slug);
    setDone(n);
    setRead(course.id, lesson.slug, !wasDone).catch((e) => {
      setDone(done);
      showToast(`Progress not saved: ${e.message}`, 'error');
    });
  };
  const toggleBookmark = () => {
    const on = !bookmarked;
    setBookmarked(on);
    setBookmark(course.id, lesson.slug, on).catch((e) => {
      setBookmarked(!on);
      showToast(e.message, 'error');
    });
  };
  const q = query.trim().toLowerCase();
  const matches = (l) => !q || l.title.toLowerCase().includes(q);

  const Pager = () => (
    <div className="lesson-pager">
      {prev ? <Link className="pager-btn" to={`/course/${id}/learn/${prev.slug}`}>❮ Previous</Link> : <span />}
      {next
        ? <Link className="pager-btn primary" to={`/course/${id}/learn/${next.slug}`} onClick={markDone}>Next ❯</Link>
        : <Link className="pager-btn primary" to={`/exam/instructions/${id}`} onClick={finishCourse}>Final exam 🎓</Link>}
    </div>
  );

  return (
    <div className="lesson-page" style={{ '--c-from': cover.from, '--c-to': cover.to }}>
      <aside className={`lesson-sidebar ${menuOpen ? 'open' : ''}`}>
        <Link to={`/course/${id}`} className="lesson-course">
          <span className="lesson-course-emblem"><CourseEmblem name={cover.key} /></span>
          <span>
            <small>{cover.tag} Tutorial</small>
            <strong>{course.title}</strong>
          </span>
        </Link>

        <div className="lesson-progress">
          <div className="lesson-progress-bar"><div style={{ width: `${percent}%` }} /></div>
          <span>{done.size}/{lessons.length} lessons read · {percent}%</span>
        </div>

        <div className="lesson-search">
          <input
            type="search"
            placeholder="Search lessons…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search lessons"
          />
        </div>

        <nav className="lesson-nav">
          {q && !lessons.some(matches) && <p className="lesson-search-empty">No lessons match “{query}”.</p>}
          {course.chapters.map((chapter, ci) => !lessons.some((l) => l.chapterIndex === ci && matches(l)) ? null : (
            <div key={chapter.title} className="lesson-nav-group">
              <h4><span>{ci + 1}</span>{chapter.title.replace(/^Week \d+: /, '')}</h4>
              {lessons.filter((l) => l.chapterIndex === ci && matches(l)).map((l) => (
                <Link
                  key={l.slug}
                  to={`/course/${id}/learn/${l.slug}`}
                  className={`lesson-nav-link ${l.slug === slug ? 'active' : ''} ${done.has(l.slug) ? 'done' : ''}`}
                >
                  <span className="dot">{done.has(l.slug) ? '✓' : ''}</span>
                  {l.title}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="lesson-main">
        <button type="button" className="lesson-menu-btn" onClick={() => setMenuOpen((o) => !o)}>
          ☰ {menuOpen ? 'Hide' : 'Show'} lessons
        </button>

        <div className="lesson-breadcrumb">
          <Link to="/courses">Courses</Link> / <Link to={`/course/${id}`}>{course.title}</Link> / <span>{lesson.chapter}</span>
        </div>

        <article className="lesson-article" key={lesson.slug}>
          <span className="lesson-kicker">{lesson.chapter.split(':')[0]} · Day {lesson.day} · Lesson {index + 1} of {lessons.length}</span>
          <div className="lesson-title-row">
            <h1>{lesson.title}</h1>
            <button
              type="button"
              className={`lesson-bookmark ${bookmarked ? 'on' : ''}`}
              onClick={toggleBookmark}
              aria-pressed={bookmarked}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark this lesson'}
            >
              {bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </button>
          </div>
          <Pager />

          {texts === null
            ? <p className="lesson-soon">Loading lesson...</p>
            : text
              ? <LessonContent source={text} />
              : <p className="lesson-soon">The text for this lesson is being written. Check back soon.</p>}

          <div className="lesson-complete">
            <button type="button" className={isDone ? 'is-done' : ''} onClick={toggleDone}>
              {isDone ? '✓ Marked as read' : 'Mark as read'}
            </button>
          </div>

          <div className="lesson-notes">
            <div className="lesson-notes-head">
              <h3>📝 My notes</h3>
              <span>{noteSaved ? (note ? 'Saved' : 'Only you can see these') : 'Saving…'}</span>
            </div>
            <textarea
              value={note}
              onChange={(e) => { setNote(e.target.value); setNoteSaved(false); }}
              placeholder="Write anything you want to remember from this lesson…"
              rows={4}
            />
          </div>

          <Pager />
        </article>
      </main>
    </div>
  );
};

export default Lesson;
