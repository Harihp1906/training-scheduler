import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import { saveSession } from '../../utils/auth';
import '../styles/public/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Sent here because the sign-in expired.
  useEffect(() => {
    if (new URLSearchParams(location.search).get('expired')) {
      showToast('Your session has ended. Please sign in again.', 'error');
    }
  }, [location.search, showToast]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.token) {
        saveSession(data.token, data.user);
        showToast(`Signed in as ${data.user.fullName}`, 'success');
        const isAdmin = data.user.role?.toLowerCase() === 'admin';
        // Go back to the page that asked for a sign-in, if any.
        const from = location.state?.from;
        navigate(from || (isAdmin ? '/admin/dashboard' : '/dashboard'), { replace: true });
      } else {
        showToast(data.message || 'Login failed', 'error');
      }

    } catch (error) {
      console.error('Error:', error);
      showToast('Cannot reach the server. Please try again later.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <h2 className="login-brand">Training Scheduler</h2>
          <h3>Welcome Back</h3>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="login-forgot">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button type="submit" className="btn-login-submit" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>

        </form>

        <p className="login-footer">
          Don't have an account?{' '}
          <Link to="/register">Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;