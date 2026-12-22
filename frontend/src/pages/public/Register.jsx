import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import { saveSession } from '../../utils/auth';
import '../styles/public/Register.css';

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (formData.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        // Sign the new student straight in, so they land on their dashboard instead of the sign-in page.
        const login = await apiFetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email.trim(), password: formData.password }),
        });
        const session = await login.json().catch(() => ({}));
        if (login.ok && session.token) {
          saveSession(session.token, session.user);
          showToast(`Welcome, ${session.user.fullName.split(' ')[0]}! Your account is ready.`, 'success');
          navigate(location.state?.from || '/dashboard', { replace: true });
        } else {
          showToast('Account created. Please sign in.', 'success');
          navigate('/login');
        }
      } else {
        showToast(data.message || 'Registration failed', 'error');
      }

    } catch (error) {
      console.error('Error:', error);
      showToast('Cannot reach the server. Please try again later.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="register-header">
          <h2 className="register-brand">Training Scheduler</h2>
          <h3>Create Account</h3>
          <p>Start your learning journey today</p>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password (min. 6 characters)"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <button type="submit" className="btn-register-submit" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <p className="register-footer">
          Already have an account?{' '}
          <Link to="/login">Sign In</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
