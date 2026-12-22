import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import '../styles/public/Login.css';

// Step 1 of "forgot password": the student enters their email and gets a reset link by email.
const ForgotPassword = () => {
  const showToast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await api('/api/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      setSentTo(email.trim());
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
          <h3>{sentTo ? 'Check your email' : 'Forgot your password?'}</h3>
        </div>

        {sentTo ? (
          <div className="reset-done" role="status">
            <div className="reset-done-icon" aria-hidden="true">📬</div>
            <p>
              If <strong>{sentTo}</strong> has an account, we've sent it a link to choose a new password.
              The link works once and expires in 30 minutes.
            </p>
            <p className="reset-hint">Don't see it? Check your spam folder, or wait two minutes and try again.</p>
            <button type="button" className="btn-login-submit" onClick={() => setSentTo('')}>Send another link</button>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            <p className="reset-intro">Enter the email you signed up with, and we'll send you a link to reset your password.</p>
            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            <button type="submit" className="btn-login-submit" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="login-footer">
          Remembered it? <Link to="/login">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
