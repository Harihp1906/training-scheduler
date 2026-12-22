import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, getUser } from '../../utils/auth';
import '../styles/admin/AdminSidebar.css';

const NAV_ITEMS = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/courses', icon: '📚', label: 'Manage Courses' },
  { to: '/admin/students', icon: '👨‍🎓', label: 'Manage Students' },
  { to: '/admin/course-students', icon: '👥', label: 'Course Students' },
  { to: '/admin/quizzes', icon: '📝', label: 'Manage Quizzes' },
  { to: '/admin/certificates', icon: '🏆', label: 'Certificates' },
  { to: '/admin/messages', icon: '✉️', label: 'Messages' },
  { to: '/admin/reports', icon: '📈', label: 'Reports' },
];

// Self-contained: figures out the active link from the route and owns logout,
// so every admin page just renders <AdminSidebar /> with no props/handlers.
const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = getUser();

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <>
      <button
        type="button"
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        ☰
      </button>

      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

      <div className={`admin-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <button
          type="button"
          className="sidebar-mobile-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          ✕
        </button>
        <div className="admin-sidebar-header">
          <div className="admin-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3z" />
              <path d="m8.8 12.2 2.2 2.2 4.3-4.6" />
            </svg>
          </div>
          <div className="admin-sidebar-title">
            <h3>Admin Panel</h3>
            <p title={user?.email}>{user?.fullName || user?.name || 'Administrator'}</p>
          </div>
        </div>
        <p className="sidebar-section-label">Menu</p>
        <nav className="sidebar-nav" aria-label="Admin">
          {NAV_ITEMS.map(item => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`sidebar-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
              >
                <span className="sidebar-link-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button type="button" onClick={handleLogout} className="sidebar-link logout">
            <span className="sidebar-link-icon" aria-hidden="true">🚪</span>
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </>
  );
};

export default AdminSidebar;
