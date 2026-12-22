import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../utils/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useToast } from '../../components/common/Toast.jsx';
import { ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/admin/CreateCourse.css';

// Courses are week-by-week text tutorials: each week has a title and one lesson per day.
let nextKey = 1;
const key = () => nextKey++;
const emptyWeek = () => ({ key: key(), title: '', lessons: [{ key: key(), title: '' }] });

const CreateCourse = () => {
  const showToast = useToast();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [courseData, setCourseData] = useState({
    title: '', category: '', level: '', duration: '', description: '', thumbnail: '',
  });
  const [weeks, setWeeks] = useState(() => [emptyWeek()]);
  const [loadingCourse, setLoadingCourse] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  // Prefill the form, including the saved weeks and lessons, when editing.
  useEffect(() => {
    if (!isEditMode) return;
    api(`/api/courses/${id}`)
      .then((data) => {
        setCourseData({
          title: data.title || '',
          category: data.category || '',
          level: data.level || '',
          duration: data.duration || '',
          description: data.description || '',
          thumbnail: data.thumbnailUrl || '',
        });
        if (data.chapters?.length) {
          setWeeks(data.chapters.map((ch) => ({
            key: key(),
            title: ch.title.replace(/^Week \d+:\s*/, ''),
            lessons: ch.lessons.map((title) => ({ key: key(), title })),
          })));
        }
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoadingCourse(false));
  }, [id, isEditMode]);

  const handleCourseChange = (e) => setCourseData({ ...courseData, [e.target.name]: e.target.value });

  const updateWeek = (wi, changes) => setWeeks(weeks.map((w, i) => (i === wi ? { ...w, ...changes } : w)));
  const updateLesson = (wi, li, title) =>
    updateWeek(wi, { lessons: weeks[wi].lessons.map((l, i) => (i === li ? { ...l, title } : l)) });
  const addWeek = () => setWeeks([...weeks, emptyWeek()]);
  const removeWeek = (wi) => setWeeks(weeks.filter((_, i) => i !== wi));
  const addLesson = (wi) => updateWeek(wi, { lessons: [...weeks[wi].lessons, { key: key(), title: '' }] });
  const removeLesson = (wi, li) => updateWeek(wi, { lessons: weeks[wi].lessons.filter((_, i) => i !== li) });

  const totalLessons = weeks.reduce((sum, w) => sum + w.lessons.length, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: courseData.title.trim(),
      category: courseData.category,
      level: courseData.level,
      duration: courseData.duration,
      description: courseData.description,
      thumbnailUrl: courseData.thumbnail.trim() || null,
      chapters: weeks.map((w) => ({ title: w.title.trim(), lessons: w.lessons.map((l) => l.title.trim()) })),
    };
    try {
      await api(isEditMode ? `/api/courses/${id}` : '/api/courses', { method: isEditMode ? 'PUT' : 'POST', body: payload });
      showToast(isEditMode ? 'Course updated successfully!' : 'Course created successfully!', 'success');
      navigate('/admin/courses');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-main">
        <div className="admin-welcome">
          <h1>{isEditMode ? 'Edit Course' : 'Create New Course'}</h1>
          <p>{isEditMode ? 'Update the course details and its weekly plan' : 'Add a new course with its week-by-week lesson plan'}</p>
        </div>

        {loadingCourse && <LoadingState label="Loading course..." />}
        {loadError && <ErrorState text={loadError} onRetry={() => window.location.reload()} />}

        {!loadingCourse && !loadError && (
          <form className="create-course-form" onSubmit={handleSubmit}>

            <div className="form-section">
              <h2>Course Details</h2>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="cc-title">Course Title</label>
                  <input id="cc-title" type="text" name="title" placeholder="e.g. Git Basics"
                    value={courseData.title} onChange={handleCourseChange} maxLength={150} required />
                </div>
                <div className="form-group">
                  <label htmlFor="cc-category">Category</label>
                  <select id="cc-category" name="category" value={courseData.category} onChange={handleCourseChange} required>
                    <option value="">Select Category</option>
                    <option value="Programming">Programming</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Database">Database</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="cc-level">Level</label>
                  <select id="cc-level" name="level" value={courseData.level} onChange={handleCourseChange} required>
                    <option value="">Select Level</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="cc-duration">Duration</label>
                  <input id="cc-duration" type="text" name="duration" placeholder="e.g. 8 weeks"
                    value={courseData.duration} onChange={handleCourseChange} required />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="cc-description">Description</label>
                <textarea id="cc-description" name="description" placeholder="What will students learn?"
                  value={courseData.description} onChange={handleCourseChange} rows={4} maxLength={2000} required />
              </div>

              <div className="form-group">
                <label htmlFor="cc-thumb">Thumbnail URL <span className="label-hint">(optional — a cover is drawn automatically)</span></label>
                <input id="cc-thumb" type="url" name="thumbnail" placeholder="https://…"
                  value={courseData.thumbnail} onChange={handleCourseChange} />
                {courseData.thumbnail && (
                  <img
                    src={courseData.thumbnail}
                    alt="Thumbnail preview"
                    className="thumbnail-preview"
                    onError={(e) => { e.target.style.display = 'none'; }}
                    onLoad={(e) => { e.target.style.display = 'block'; }}
                  />
                )}
              </div>
            </div>

            <div className="form-section">
              <div className="section-header">
                <h2>Weekly Plan <span className="label-hint">{weeks.length} week{weeks.length === 1 ? '' : 's'} · {totalLessons} lesson{totalLessons === 1 ? '' : 's'}</span></h2>
                <button type="button" className="btn-add-chapter" onClick={addWeek}>➕ Add Week</button>
              </div>
              <p className="form-hint">
                One lesson per day, up to 10 a week. Lesson text is written in
                {' '}<code>frontend/public/lessons</code>. Once students enroll, the plan can no longer be changed.
              </p>

              {weeks.map((week, wi) => (
                <div className="chapter-form" key={week.key}>
                  <div className="chapter-form-header">
                    <h3>Week {wi + 1}</h3>
                    {weeks.length > 1 && (
                      <button type="button" className="btn-remove" onClick={() => removeWeek(wi)}>🗑️ Remove week</button>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor={`week-${week.key}`}>Week Title</label>
                    <input id={`week-${week.key}`} type="text" placeholder="e.g. Getting Started"
                      value={week.title} onChange={(e) => updateWeek(wi, { title: e.target.value })} maxLength={150} required />
                  </div>

                  <div className="lessons-form">
                    <h4>Lessons</h4>
                    {week.lessons.map((lesson, li) => (
                      <div className="lesson-row" key={lesson.key}>
                        <span className="lesson-day">Day {li + 1}</span>
                        <input
                          type="text"
                          aria-label={`Week ${wi + 1}, day ${li + 1} lesson title`}
                          placeholder="Lesson title"
                          value={lesson.title}
                          onChange={(e) => updateLesson(wi, li, e.target.value)}
                          maxLength={200}
                          required
                        />
                        {week.lessons.length > 1 && (
                          <button type="button" className="btn-remove-lesson" onClick={() => removeLesson(wi, li)} aria-label={`Remove day ${li + 1}`}>
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    {week.lessons.length < 10 && (
                      <button type="button" className="btn-add-lesson" onClick={() => addLesson(wi)}>➕ Add Lesson</button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate('/admin/courses')}>Cancel</button>
              <button type="submit" className="btn-create" disabled={saving}>
                {saving ? 'Saving…' : isEditMode ? '✅ Save Changes' : '✅ Create Course'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateCourse;
