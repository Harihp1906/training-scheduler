import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import CourseCover from '../../components/student/CourseCover.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/admin/ManageCourses.css';

const ManageCourses = () => {
  const showToast = useToast();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    setLoadError('');
    api('/api/courses/all')
      .then(setCourses)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  // A course with enrolled students can't be deleted; the server explains, and hiding it is the alternative.
  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) return;
    setBusy(course.id);
    try {
      await api(`/api/courses/${course.id}`, { method: 'DELETE' });
      setCourses((list) => list.filter((c) => c.id !== course.id));
      showToast('Course deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  // Hidden courses disappear from the public catalogue; enrolled students keep their progress.
  const togglePublished = async (course) => {
    setBusy(course.id);
    try {
      const updated = await api(`/api/courses/${course.id}`, {
        method: 'PUT',
        body: {
          title: course.title,
          category: course.category,
          level: course.level,
          durationWeeks: course.durationWeeks,
          description: course.description,
          thumbnailUrl: course.thumbnailUrl,
          published: !course.published,
        },
      });
      setCourses((list) => list.map((c) => (c.id === course.id ? updated : c)));
      showToast(updated.published ? `"${course.title}" is visible to students again.` : `"${course.title}" is now hidden from the catalogue.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="admin-page">

      <AdminSidebar />

      {/* Main Content */}
      <div className="admin-main">

        <div className="admin-welcome">
          <div className="section-header">
            <div>
              <h1>Manage Courses</h1>
              <p>Add, edit or delete courses from the platform</p>
            </div>
            <Link to="/admin/courses/create" className="btn-add-course">
              ➕ Add New Course
            </Link>
          </div>
        </div>

        {/* Courses Table */}
        {loading && <LoadingState label="Loading courses..." />}
        {!loading && loadError && <ErrorState text={loadError} onRetry={load} />}
        {!loading && !loadError && courses.length === 0 && (
          <EmptyState icon="📚" title="No courses yet" text="Create the first course with its weekly lesson plan." action="Add New Course" to="/admin/courses/create" />
        )}

        {!loading && !loadError && courses.length > 0 && (
          <div className="admin-section">
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th></th>
                    <th>Course Title</th>
                    <th>Category</th>
                    <th>Level</th>
                    <th>Duration</th>
                    <th>Lessons</th>
                    <th>Students</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course, index) => (
                    <tr key={course.id}>
                      <td>{index + 1}</td>
                      <td>
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt="" className="course-row-thumbnail" />
                        ) : (
                          // Same cover art as the course cards, drawn at card size and scaled down.
                          <div className="course-row-cover" aria-hidden="true">
                            <div className="course-row-cover-inner">
                              <CourseCover course={course} />
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="course-title-cell">{course.title}</td>
                      <td>
                        <span className="category-badge">{course.category}</span>
                      </td>
                      <td>
                        <span className={`level-badge ${(course.level || '').toLowerCase()}`}>
                          {course.level}
                        </span>
                      </td>
                      <td>{course.duration}</td>
                      <td>{course.totalLessons}</td>
                      <td>{course.students ?? 0}</td>
                      <td>
                        <button
                          type="button"
                          className={`visibility-toggle ${course.published ? 'on' : 'off'}`}
                          onClick={() => togglePublished(course)}
                          disabled={busy === course.id}
                          aria-pressed={course.published}
                          title={course.published ? 'Click to hide from the catalogue' : 'Click to show in the catalogue'}
                        >
                          {course.published ? '● Published' : '○ Hidden'}
                        </button>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/courses/edit/${course.id}`} className="btn-edit">✏️ Edit</Link>
                          <button className="btn-delete" onClick={() => handleDelete(course)} disabled={busy === course.id}>🗑️ Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default ManageCourses;