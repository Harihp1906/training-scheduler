import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../utils/api';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States.jsx';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../styles/admin/CourseStudents.css';

const CERTIFICATE_LABEL = {
  VALID: '🏆 Issued',
  PENDING: '⏳ Waiting for review',
  REJECTED: '✖ Rejected',
  REVOKED: '⛔ Revoked',
};

const formatDate = (iso) => (iso
  ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  : '—');

// Students join courses on their own, so this lists, for every course, the people who joined it.
const CourseStudents = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    api('/api/admin/course-students')
      .then((data) => {
        setCourses(data);
        setSelectedId((current) => current ?? data.find((c) => c.students.length > 0)?.courseId ?? data[0]?.courseId ?? null);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const selected = courses.find((c) => c.courseId === selectedId);
  const totalJoined = courses.reduce((sum, c) => sum + c.students.length, 0);

  const shown = useMemo(() => {
    if (!selected) return [];
    const q = search.trim().toLowerCase();
    if (!q) return selected.students;
    return selected.students.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
  }, [selected, search]);

  const finished = selected ? selected.students.filter((s) => s.progress >= 100).length : 0;

  return (
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-main">
        <div className="admin-welcome">
          <h1>Course Students</h1>
          <p>See who has joined each course and how far they have got</p>
        </div>

        {loading && <LoadingState label="Loading course students..." />}
        {!loading && loadError && (
          <ErrorState text="Could not reach the server. Check that the backend is running, then try again." onRetry={load} />
        )}

        {!loading && !loadError && courses.length === 0 && (
          <EmptyState icon="📚" title="No courses yet" text="Create a course first; students who join it will show up here." action="Create a course" to="/admin/courses/create" />
        )}

        {!loading && !loadError && courses.length > 0 && (
          <div className="cs-layout">
            <aside className="cs-courses" aria-label="Courses">
              <p className="cs-courses-total">{totalJoined} enrolment{totalJoined === 1 ? '' : 's'} across {courses.length} courses</p>
              <ul>
                {courses.map((c) => (
                  <li key={c.courseId}>
                    <button
                      type="button"
                      className={`cs-course ${c.courseId === selectedId ? 'active' : ''}`}
                      aria-pressed={c.courseId === selectedId}
                      onClick={() => { setSelectedId(c.courseId); setSearch(''); }}
                    >
                      <span className="cs-course-title">{c.title}</span>
                      <span className="cs-course-count">{c.students.length}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>

            <section className="admin-section cs-detail">
              {selected && (
                <>
                  <div className="cs-detail-head">
                    <div>
                      <h2>{selected.title}</h2>
                      <p className="cs-detail-sub">
                        {selected.students.length} student{selected.students.length === 1 ? '' : 's'} joined
                        {selected.students.length > 0 && ` · ${finished} finished every lesson`}
                      </p>
                    </div>
                    {selected.students.length > 0 && (
                      <input
                        type="search"
                        className="students-search cs-search"
                        placeholder="Search by name or email..."
                        aria-label="Search students in this course"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    )}
                  </div>

                  {selected.students.length === 0 && (
                    <EmptyState icon="🧑‍🎓" title="No one has joined yet" text="Students who enrol in this course will appear here." />
                  )}

                  {selected.students.length > 0 && shown.length === 0 && (
                    <p className="cs-no-match">No student in this course matches “{search}”.</p>
                  )}

                  {shown.length > 0 && (
                    <div className="admin-table-wrapper">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Joined</th>
                            <th>Last active</th>
                            <th>Progress</th>
                            <th>Certificate</th>
                            <th>Account</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shown.map((s) => (
                            <tr key={s.userId}>
                              <td>
                                <div className="student-info">
                                  <span className="student-avatar">👤</span>
                                  <div>
                                    <p className="student-name">{s.name}</p>
                                    <p className="student-email">{s.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td>{formatDate(s.enrolledAt)}</td>
                              <td>{formatDate(s.lastVisitedAt)}</td>
                              <td>
                                <div className="table-progress">
                                  <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${s.progress}%` }}></div>
                                  </div>
                                  <span>{s.progress}%</span>
                                </div>
                              </td>
                              <td>
                                <span className={`cs-cert ${s.certificate ? s.certificate.toLowerCase() : 'none'}`}>
                                  {s.certificate ? CERTIFICATE_LABEL[s.certificate] : 'Not yet'}
                                </span>
                              </td>
                              <td>
                                <span className={`status-badge ${s.status === 'Blocked' ? 'cs-blocked' : 'active'}`}>{s.status}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseStudents;
