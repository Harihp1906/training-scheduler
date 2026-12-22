import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTheme } from '../../utils/theme';
import { clearSession, getUser } from '../../utils/auth';
import '../styles/common/Navbar.css';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, toggleTheme] = useTheme();

  // Navbar sits outside <Routes> and never remounts, so it listens for sign-in changes.
  useEffect(() => {
    const refresh = () => setUser(getUser());
    refresh();
    window.addEventListener('ts-auth', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('ts-auth', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">Training Scheduler</Link>
      </div>

      <button
        type="button"
        className="navbar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? '✕' : '☰'}
      </button>

      <div className={`navbar-collapse ${mobileOpen ? 'open' : ''}`}>
        <ul className="navbar-links">
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/about">About</NavLink></li>
          <li><NavLink to="/courses">Courses</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
        </ul>
        <div className="navbar-buttons">
          <button
            type="button"
            className="btn-theme"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <span key={theme}>{theme === 'dark' ? '☀️' : '🌙'}</span>
          </button>
          {user ? (
            <>
              <Link to={isAdmin ? '/admin/dashboard' : '/dashboard'} className="btn-login">
                {user.fullName?.split(' ')[0] || 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-register btn-navbar-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-login">Sign In</Link>
              <Link to="/register" className="btn-register">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
