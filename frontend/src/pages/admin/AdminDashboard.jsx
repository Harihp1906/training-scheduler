import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { apiFetch } from '../../utils/api';
import { getUser } from '../../utils/auth';
import { LoadingState, ErrorState } from '../../components/common/States.jsx';
import AdminSidebar from '../../components/admin/AdminSidebar';
import StatsCard from '../../components/admin/StatsCard';
import '../styles/admin/AdminDashboard.css';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const AdminDashboard = () => {
  const firstName = getUser()?.fullName?.split(' ')[0];
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const [statsData, setStatsData] = useState(null);
  const [recentStudents, setRecentStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/admin/stats').then(res => res.json()),
      apiFetch('/api/admin/students/recent').then(res => res.json()),
    ])
      .then(([statsRes, recentRes]) => {
        setStatsData(statsRes);
        setRecentStudents(recentRes);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading admin dashboard:', err);
        setLoadError(true);
        setLoading(false);
      });
  }, []);

  const stats = statsData ? [
    { title: 'Total Students', value: statsData.totalStudents, icon: '👨‍🎓', tone: 'green' },
    { title: 'Total Courses', value: statsData.totalCourses, icon: '📚', tone: 'blue' },
    { title: 'Certificates Issued', value: statsData.certificatesIssued, icon: '🏆', tone: 'gold' },
    { title: 'Exams In Progress', value: statsData.activeExams, icon: '📝', tone: 'rose' },
  ] : [];

  return (
    <div className="admin-page">

      <AdminSidebar />

      {/* Main Content */}
      <div className="admin-main">

        <div className="admin-welcome">
          <p className="admin-eyebrow">{today}</p>
          <h1>{greeting()}{firstName ? `, ${firstName}` : ''} 👋</h1>
          <p>Here's what's happening on Training Scheduler today.</p>
        </div>

        {loading && <LoadingState label="Loading dashboard..." />}
        {!loading && loadError && (
          <ErrorState text="Could not reach the server. Check that the backend is running, then try again." onRetry={() => window.location.reload()} />
        )}

        {/* Stats */}
        {!loading && !loadError && <div className="admin-stats">
          {stats.map((stat) => (
            <StatsCard key={stat.title} icon={stat.icon} value={stat.value} label={stat.title} tone={stat.tone} />
          ))}
        </div>}

        {/* Exam attempts waiting for review */}
        {!loading && !loadError && statsData?.pendingCertificates > 0 && (
          <Link to="/admin/certificates" className="admin-alert">
            <span className="admin-alert-icon">⏳</span>
            <span>
              <strong>
                {statsData.pendingCertificates} exam attempt{statsData.pendingCertificates === 1 ? '' : 's'} waiting for your review
              </strong>
              <small>Check the proctoring flags, then approve or reject each certificate.</small>
            </span>
            <span className="admin-alert-go">Review ❯</span>
          </Link>
        )}

        {/* New Contact page messages */}
        {!loading && !loadError && statsData?.newMessages > 0 && (
          <Link to="/admin/messages" className="admin-alert admin-alert-info">
            <span className="admin-alert-icon">✉️</span>
            <span>
              <strong>
                {statsData.newMessages} new message{statsData.newMessages === 1 ? '' : 's'} from the Contact page
              </strong>
              <small>Read them, reply by email, then mark them handled.</small>
            </span>
            <span className="admin-alert-go">Read ❯</span>
          </Link>
        )}

        {/* Quick Actions */}
        <div className="admin-quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/admin/courses/create" className="action-card">
              <span>➕</span>
              <p>Add New Course</p>
            </Link>
            <Link to="/admin/course-students" className="action-card">
              <span>👥</span>
              <p>Course Students</p>
            </Link>
            <Link to="/admin/certificates" className="action-card">
              <span>🏆</span>
              <p>Certificates</p>
            </Link>
            <Link to="/admin/reports" className="action-card">
              <span>📈</span>
              <p>View Reports</p>
            </Link>
          </div>
        </div>

        {/* Recent Students */}
        {!loading && !loadError && <div className="admin-section">
          <div className="section-header">
            <h2>Recent Students</h2>
            <Link to="/admin/students" className="view-all">View All →</Link>
          </div>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((student, index) => (
                  <tr key={`${student.id}-${index}`}>
                    <td>
                      <div className="student-info">
                        <span className="student-avatar">👤</span>
                        <div>
                          <p className="student-name">{student.name}</p>
                          <p className="student-email">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{student.course}</td>
                    <td>
                      <div className="table-progress">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${student.progress}%` }}></div>
                        </div>
                        <span>{student.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <Link to={`/admin/students`} className="btn-view">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>}

      </div>
    </div>
  );
}

export default AdminDashboard;
