import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { getUser } from '../../utils/auth';
import { getMyCertificates } from '../../data/certificates';
import { getSummary, getBookmarks } from '../../data/learning';
import { getCourseCover } from '../../data/courseCovers';
import CourseEmblem from '../../components/student/CourseEmblem.jsx';
import StudentSidebar from '../../components/student/StudentSidebar';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/student/Dashboard.css';

const Dashboard = () => {
  const [user] = useState(() => getUser());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([getSummary(), getBookmarks(), getMyCertificates()])
      .then(([summary, bookmarks, certs]) => {
        const courses = summary.courses.filter((c) => c.completedLessons > 0);
        setData({
          courses,
          last: summary.lastLesson,
          streak: summary.streak,
          week: summary.week.map((d, i) => ({ ...d, key: d.date, isToday: i === summary.week.length - 1 })),
          bookmarks: bookmarks.slice(0, 5).map((b) => b.lesson),
          notes: summary.stats.notes,
          completed: courses.filter((c) => c.percent === 100).length,
          lessonsRead: summary.stats.lessonsRead,
          certificates: certs.filter((c) => c.status === 'VALID').length,
          pending: certs.filter((c) => c.status === 'PENDING').length,
        });
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error || !data) {
    return (
      <div className="dashboard-page">
        <StudentSidebar user={user} />
        <div className="dashboard-main">
          {error ? <ErrorState text={error} onRetry={load} /> : <LoadingState label="Loading your dashboard..." />}
        </div>
      </div>
    );
  }

  const weekMax = Math.max(1, ...data.week.map((d) => d.count));
  const weekTotal = data.week.reduce((s, d) => s + d.count, 0);

  return (
    <div className="dashboard-page">

      <StudentSidebar user={user} />

      <div className="dashboard-main">

        {/* Welcome + streak */}
        <div className="dashboard-welcome dash-welcome-row">
          <div>
            <h1>Welcome back, {user?.fullName?.split(' ')[0]}! 👋</h1>
            <p>{data.streak > 0 ? 'Keep your streak going — one lesson a day is enough.' : 'Read a lesson today to start a streak.'}</p>
          </div>
          <div className={`streak-chip ${data.streak > 0 ? 'on' : ''}`} title="Days in a row with at least one lesson read">
            <span className="streak-flame">🔥</span>
            <strong>{data.streak}</strong>
            <span>day{data.streak === 1 ? '' : 's'} streak</span>
          </div>
        </div>

        {/* Resume */}
        {data.last ? (
          <Link to={`/course/${data.last.courseId}/learn/${data.last.slug}`} className="resume-card">
            <span className="resume-emblem"><CourseEmblem name={getCourseCover({ title: data.last.courseTitle }).key} /></span>
            <div className="resume-text">
              <small>Continue where you left off</small>
              <strong>{data.last.title}</strong>
              <span>{data.last.courseTitle}</span>
            </div>
            <span className="resume-go">Resume ❯</span>
          </Link>
        ) : (
          <EmptyState icon="🚀" title="Start your first lesson" text="Pick a course and read the first lesson. Your progress and streak will show up here." action="Browse courses" to="/courses" />
        )}

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="dash-stat-card"><h2>{data.courses.length}</h2><p>Courses started</p></div>
          <div className="dash-stat-card"><h2>{data.lessonsRead}</h2><p>Lessons read</p></div>
          <div className="dash-stat-card"><h2>{data.completed}</h2><p>Courses finished</p></div>
          <div className="dash-stat-card">
            <h2>{data.certificates}</h2>
            <p>Certificates{data.pending ? ` · ${data.pending} pending` : ''}</p>
          </div>
        </div>

        <div className="dash-grid">
          {/* Weekly activity */}
          <div className="dashboard-section dash-week">
            <div className="dash-section-head">
              <h2>This week</h2>
              <span>{weekTotal} lesson{weekTotal === 1 ? '' : 's'} read</span>
            </div>
            <div className="week-chart" role="img" aria-label={`Lessons read per day this week: ${data.week.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
              {data.week.map((d) => (
                <div className={`week-col ${d.isToday ? 'today' : ''}`} key={d.key}>
                  <div className="week-bar-area">
                    <div
                      className={`week-bar ${d.count ? '' : 'zero'}`}
                      style={{ height: `${(d.count / weekMax) * 100}%` }}
                    >
                      <span className="week-tip">{d.count} lesson{d.count === 1 ? '' : 's'}</span>
                    </div>
                  </div>
                  <span className="week-label">{d.isToday ? 'Today' : d.label}</span>
                </div>
              ))}
            </div>
            <table className="sr-only">
              <caption>Lessons read per day</caption>
              <tbody>{data.week.map((d) => <tr key={d.key}><th>{d.label}</th><td>{d.count}</td></tr>)}</tbody>
            </table>
          </div>

          {/* Bookmarks */}
          <div className="dashboard-section dash-bookmarks">
            <div className="dash-section-head">
              <h2>Bookmarks</h2>
              <span>{data.notes} note{data.notes === 1 ? '' : 's'}</span>
            </div>
            {data.bookmarks.length === 0 ? (
              <p className="dash-muted">Tap ☆ Bookmark on any lesson to save it here.</p>
            ) : (
              <ul className="bookmark-list">
                {data.bookmarks.map((b) => (
                  <li key={`${b.courseId}-${b.slug}`}>
                    <Link to={`/course/${b.courseId}/learn/${b.slug}`}>
                      <span className="bookmark-star">★</span>
                      <span>
                        <strong>{b.title}</strong>
                        <small>{b.courseTitle}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Courses in progress */}
        <div className="dashboard-section">
          <h2>My Courses</h2>
          <div className="enrolled-courses">
            {data.courses.length === 0 ? (
              <EmptyState icon="📚" title="No courses started yet" text="Open any course and press Start Learning." action="Browse courses" to="/courses" />
            ) : (
              data.courses.map(({ courseId, title, completedLessons, totalLessons, percent, nextLesson }) => (
                <div className="enrolled-card" key={courseId}>
                  <div className="enrolled-info">
                    <h3>{title}</h3>
                    <p>{completedLessons} of {totalLessons} lessons{percent === 100 ? ' · ready for the final exam' : nextLesson ? ` · next: ${nextLesson.title}` : ''}</p>
                  </div>
                  <div className="enrolled-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                    </div>
                    <span>{percent}%</span>
                  </div>
                  <Link
                    to={percent === 100 || !nextLesson ? `/exam/instructions/${courseId}` : `/course/${courseId}/learn/${nextLesson.slug}`}
                    className="btn-continue"
                  >
                    {percent === 100 ? 'Final exam' : 'Continue'}
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
