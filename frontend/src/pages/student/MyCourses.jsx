import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { getUser } from '../../utils/auth';
import { getMyEnrollments } from '../../data/learning';
import { getMyCertificates } from '../../data/certificates';
import StudentSidebar from '../../components/student/StudentSidebar';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/student/MyCourses.css';

const MyCourses = () => {
  const [user] = useState(() => getUser());
  const [enrollments, setEnrollments] = useState(null);
  const [error, setError] = useState('');

  // Enrolled courses with progress, and the certificate for each one if it was issued.
  const load = useCallback(() => {
    setError('');
    Promise.all([getMyEnrollments(), getMyCertificates()])
      .then(([list, certs]) => setEnrollments(list.map((e) => ({
        id: e.id,
        course: e.course,
        read: e.completedLessons,
        total: e.totalLessons,
        next: e.nextLesson,
        progress: e.progress,
        status: e.progress === 100 ? 'Completed' : e.completedLessons > 0 ? 'In Progress' : 'Not started',
        certificate: certs.find((c) => c.status === 'VALID' && String(c.courseId) === String(e.course.id)),
      }))))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="dashboard-page">

      <StudentSidebar user={user} />

      {/* Main Content */}
      <div className="dashboard-main">

        <div className="dashboard-welcome">
          <h1>My Courses</h1>
          <p>Track your enrolled courses and progress</p>
        </div>

        <div className="mycourses-grid">
          {error ? (
            <ErrorState text={error} onRetry={load} />
          ) : !enrollments ? (
            <LoadingState label="Loading your courses..." />
          ) : enrollments.length === 0 ? (
            <EmptyState icon="📚" title="No courses yet" text="Open a course and press Enroll or Start Learning. It will appear here with your progress." action="Browse courses" to="/courses" />
          ) : (
            enrollments.map(enrollment => {
              const { certificate } = enrollment;
              return (
                <div className="mycourse-card" key={enrollment.id}>

                <div className="mycourse-top">
                  <span className="course-category">{enrollment.course.category}</span>
                  <span className={`mycourse-status ${enrollment.status === 'Completed' ? 'completed' : 'inprogress'}`}>
                    {enrollment.status}
                  </span>
                </div>

                <h3>{enrollment.course.title}</h3>

                <div className="mycourse-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${enrollment.progress}%` }}></div>
                  </div>
                  <span>{enrollment.progress}%</span>
                </div>

                <p className="mycourse-lessons">{enrollment.read} of {enrollment.total} lessons read</p>

                <div className="mycourse-actions">
                  <Link
                    to={enrollment.status === 'Completed' || !enrollment.next ? `/exam/instructions/${enrollment.course.id}` : `/course/${enrollment.course.id}/learn/${enrollment.next.slug}`}
                    className="btn-continue"
                  >
                    {enrollment.status === 'Completed' ? 'Final exam' : enrollment.read ? 'Continue' : 'Start'}
                  </Link>
                  {certificate && (
                    <Link to={`/certificate/${certificate.certificateCode}`} className="btn-certificate">
                      🏆 Certificate
                    </Link>
                  )}
                </div>

              </div>
            );
          })
          )}
        </div>

      </div>
    </div>
  );
}

export default MyCourses;