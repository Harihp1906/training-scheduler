import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import '../styles/public/Login.css';

// Step 2 of "forgot password": opened from the emailed link, sets the new password.
const ResetPassword = () => {
  const showToast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
    if (password !== confirm) { showToast('Passwords do not match', 'error'); return; }
    setSubmitting(true);
    try {
      const res = await api('/api/auth/reset-password', { method: 'POST', body: { token, newPassword: password } });
      showToast(res.message || 'Your password has been changed.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      showToast(err.message || 'Cannot reach the server. Please try again later.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h2 className="login-brand">Training Scheduler</h2>
          <h3>Choose a new password</h3>
        </div>

        {!token ? (
          <div className="reset-done" role="alert">
            <div className="reset-done-icon" aria-hidden="true">🔗</div>
            <p>This reset link is incomplete. Open the link from your email again, or ask for a new one.</p>
            <Link to="/forgot-password" className="btn-login-submit reset-link-btn">Get a new link</Link>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="password"
                placeholder="New password (at least 6 characters)"
                aria-label="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
            <div className="form-group">
              <input
                type="password"
                placeholder="Confirm new password"
                aria-label="Confirm new password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            <button type="submit" className="btn-login-submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}

        <p className="login-footer">
          <Link to="/login">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
