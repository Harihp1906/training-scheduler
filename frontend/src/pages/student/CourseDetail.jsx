import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useToast } from '../../components/common/Toast.jsx';
import { getSampleCourse } from '../../data/sampleCourses';
import { flattenLessons, slugify } from '../../data/lessons';
import { getEligibility } from '../../data/certificates';
import { getCourse, getMyEnrollments, enroll } from '../../data/learning';
import { EXAM_RULES } from '../../data/exams';
import { getUser, isAdmin } from '../../utils/auth';
import CourseCover from '../../components/student/CourseCover.jsx';
import { LoadingState } from '../../components/common/States.jsx';
import '../styles/student/CourseDetail.css';

const CourseDetail = () => {
  const showToast = useToast();

  const { id } = useParams();
  const [activeChapter, setActiveChapter] = useState(0);
  const [course, setCourse] = useState(null);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [user] = useState(() => getUser());
  const student = user && !isAdmin(user);
  const [enrollment, setEnrollment] = useState(null);
  const [exam, setExam] = useState(null);
  const [enrollmentLoading, setEnrollmentLoading] = useState(Boolean(student));
  const [enrolling, setEnrolling] = useState(false);

  // The course and its outline come from the backend; the built-in copy is shown if it can't be reached.
  useEffect(() => {
    setLoading(true);
    getCourse(id)
      .then((data) => { setCourse(data); setOffline(false); })
      .catch(() => {
        const sample = getSampleCourse(id);
        if (sample) { setCourse(sample); setOffline(true); } else setError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // A signed-in student's enrollment and final-exam status for this course.
  const loadStatus = useCallback(() => {
    if (!student) return;
    setEnrollmentLoading(true);
    Promise.all([getMyEnrollments(), getEligibility(id)])
      .then(([list, eligibility]) => {
        setEnrollment(list.find((e) => String(e.course.id) === String(id)) || null);
        setExam(eligibility);
      })
      .catch((err) => console.error('Could not load course status:', err))
      .finally(() => setEnrollmentLoading(false));
  }, [id, student]);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enroll(id);
      showToast('You are enrolled. Happy learning!', 'success');
      loadStatus();
    } catch (err) {
      showToast(err.message || 'Could not enroll in this course', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  // Students open lessons only after enrolling; guests and admins can browse the outline.
  const locked = student && !enrollmentLoading && !enrollment;
  const lessonsOpen = student ? Boolean(enrollment) : Boolean(user);
  const askToEnroll = () => showToast('Enroll in this course to open its lessons. It is free.', 'error');

  const chapters = course?.chapters || [];
  const allLessons = flattenLessons(chapters);
  const firstLesson = allLessons[0];
  const nextLesson = enrollment?.nextLesson;
  const readCount = exam?.lessonsRead ?? enrollment?.completedLessons ?? 0;
  const readPercent = allLessons.length ? Math.min(100, Math.round((readCount / allLessons.length) * 100)) : 0;
  const rules = exam
    ? { questionCount: exam.questionCount, timeLimitMinutes: exam.timeLimitMinutes, passPercent: exam.passPercent }
    : EXAM_RULES;

  if (loading) return <div className="coursedetail-page" style={{ padding: '2rem' }}><LoadingState label="Loading course..." /></div>;
  if (error || !course) return <div className="coursedetail-page"><p style={{ padding: '2rem' }}>Course not found.</p></div>;

  return (
    <div className="coursedetail-page">

      {/* Header */}
      <div className="coursedetail-header">
        <div className="coursedetail-info">
          <span className="course-category">{course.category}</span>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <div className="coursedetail-meta">
            <span>📅 {course.duration}</span>
            <span>📚 {course.totalLessons} lessons</span>
            <span>⏱ 1 hour a day, 5 days a week</span>
            <span>🎯 {course.level}</span>
          </div>

          <div className="coursedetail-cta">
            {!user ? (
              <Link to="/login" state={{ from: `/course/${id}` }} className="btn-enroll">🔐 Sign in to enroll</Link>
            ) : !student ? null : enrollmentLoading ? (
              <span className="btn-enroll is-loading" aria-hidden="true">Checking…</span>
            ) : !enrollment ? (
              <>
                <button type="button" className="btn-enroll" onClick={handleEnroll} disabled={enrolling || offline}>
                  {enrolling ? 'Enrolling…' : '➕ Enroll now, it\'s free'}
                </button>
                <span className="cta-note">Enroll to unlock all {course.totalLessons} lessons, the practice quiz and the final exam.</span>
              </>
            ) : firstLesson ? (
              <>
                <Link
                  to={`/course/${id}/learn/${(nextLesson && enrollment.completedLessons ? nextLesson.slug : firstLesson.slug)}`}
                  className="btn-enroll"
                >
                  {enrollment.completedLessons ? '📖 Continue learning' : '📖 Start learning'}
                </Link>
                <span className="cta-note">✅ Enrolled · {enrollment.progress}% complete</span>
              </>
            ) : null}
          </div>
        </div>
        {course.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt={course.title} className="coursedetail-thumbnail" />
        ) : (
          <div className="coursedetail-thumbnail coursedetail-cover">
            <CourseCover course={course} size="hero" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="coursedetail-content">

        {/* Chapters */}
        <div className="chapters-list">
          <h2>Course Content</h2>
          {chapters.map((chapter, index) => (
            <div className="chapter-item" key={chapter.title}>
              <div
                className={`chapter-header ${activeChapter === index ? 'active' : ''}`}
                onClick={() => setActiveChapter(activeChapter === index ? -1 : index)}
              >
                <div className="chapter-title">
                  <span className="chapter-number">{index + 1}</span>
                  <h3>{chapter.title}</h3>
                  <span className="chapter-count">{chapter.lessons.length} lessons</span>
                </div>
                <span>{activeChapter === index ? '▲' : '▼'}</span>
              </div>

              {activeChapter === index && (
                <div className="lessons-list">
                  {chapter.lessons.map((title) => (lessonsOpen || !user ? (
                    <Link className="lesson-item" key={title} to={user ? `/course/${id}/learn/${slugify(title)}` : '/login'} state={user ? undefined : { from: `/course/${id}` }}>
                      <span className="lesson-status">📄</span>
                      <span className="lesson-title">{title}</span>
                      <span className="lesson-duration">{user ? 'Read ❯' : 'Sign in ❯'}</span>
                    </Link>
                  ) : (
                    <button type="button" className="lesson-item locked" key={title} onClick={askToEnroll}>
                      <span className="lesson-status">🔒</span>
                      <span className="lesson-title">{title}</span>
                      <span className="lesson-duration">Enroll to read</span>
                    </button>
                  )))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Side Panel */}
        <div className="coursedetail-side">
          <div className="side-card side-start">
            <h3>Learn at your own pace</h3>
            <p>Text tutorials with examples you can copy and try. Read in order, or jump to any lesson.</p>
            {offline && <p className="side-note">Showing the offline copy: the server could not be reached.</p>}
            {firstLesson && locked ? (
              <button type="button" className="btn-quiz" onClick={handleEnroll} disabled={enrolling || offline}>
                {enrolling ? 'Enrolling…' : '➕ Enroll to start'}
              </button>
            ) : firstLesson && (
              <Link
                to={user ? `/course/${id}/learn/${(nextLesson && enrollment?.completedLessons ? nextLesson.slug : firstLesson.slug)}` : '/login'}
                state={user ? undefined : { from: `/course/${id}` }}
                className="btn-quiz"
              >
                {!user ? '🔐 Sign in to start' : enrollment?.completedLessons ? '📖 Continue learning' : '📖 Start learning'}
              </Link>
            )}
          </div>

          <div className="side-card side-exam">
            <h3>🎓 Final exam & certificate</h3>
            <p>{rules.questionCount} MCQs · {rules.timeLimitMinutes} min · AI proctored · pass {rules.passPercent}%</p>
            {!student ? (
              <p className="side-note">{user ? 'Students take the exam after reading every lesson.' : 'Sign in, read every lesson, then take the exam to earn a certificate.'}</p>
            ) : enrollmentLoading || !exam ? (
              <p className="side-note">Loading...</p>
            ) : (
              <>
                <div className="side-progress">
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${readPercent}%` }}></div></div>
                  <span>{readCount}/{allLessons.length}</span>
                </div>
                {exam.reason === 'certified' ? (
                  <Link to={`/certificate/${exam.certificate.certificateCode}`} className="btn-exam">🏆 View certificate</Link>
                ) : exam.reason === 'pending' ? (
                  <>
                    <p className="side-note">Passed with {exam.certificate.score}% — waiting for admin verification.</p>
                    <Link to={`/certificate/${exam.certificate.id}`} className="btn-exam">⏳ Check status</Link>
                  </>
                ) : exam.reason === 'enroll' ? (
                  <p className="side-note">Enroll in the course to unlock the exam.</p>
                ) : exam.reason === 'lessons' ? (
                  <p className="side-note">🔒 Read every lesson to unlock the exam.</p>
                ) : exam.reason === 'attempts' ? (
                  <p className="side-note">No attempts left.</p>
                ) : (
                  <Link to={`/exam/instructions/${id}`} className="btn-exam">
                    🎓 {exam.inProgressAttemptId ? 'Resume final exam' : `Take final exam (${exam.attemptsLeft} attempt${exam.attemptsLeft === 1 ? '' : 's'} left)`}
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="side-card">
            <h3>Your Progress</h3>

            {!user ? (
              <>
                <p>Sign in to enroll and track your progress in this course.</p>
                <Link to="/login" state={{ from: `/course/${id}` }} className="btn-quiz">🔐 Sign in to enroll</Link>
              </>
            ) : !student ? (
              <p>You're signed in as an admin. Manage this course from the admin pages.</p>
            ) : enrollmentLoading ? (
              <p>Loading...</p>
            ) : !enrollment ? (
              <>
                <p>You're not enrolled in this course yet. Use <strong>Enroll now</strong> at the top of the page to begin.</p>
              </>
            ) : (
              <>
                <div className="side-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${enrollment.progress}%` }}></div>
                  </div>
                  <span>{enrollment.progress}%</span>
                </div>
                <p>{enrollment.completedLessons} of {enrollment.totalLessons} lessons read</p>
                <Link to={`/quiz/${id}`} className="btn-quiz">
                  📝 Take Practice Quiz
                </Link>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default CourseDetail;