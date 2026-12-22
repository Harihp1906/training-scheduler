import { useState } from 'react';
import { getUser, isAdmin, updateStoredUser } from '../../utils/auth';
import { api } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import StudentSidebar from '../../components/student/StudentSidebar';
import '../styles/student/Profile.css';

const Profile = () => {
  const showToast = useToast();
  const [user, setUser] = useState(() => getUser());
  const [fullName, setFullName] = useState(() => getUser()?.fullName || '');
  const [savingName, setSavingName] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const updated = await api('/api/auth/me', { method: 'PUT', body: { fullName: fullName.trim() } });
      updateStoredUser(updated);
      setUser(updated);
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      showToast('The new passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await api('/api/auth/password', { method: 'PUT', body: { currentPassword: passwords.current, newPassword: passwords.next } });
      setPasswords({ current: '', next: '', confirm: '' });
      showToast('Password changed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const setPw = (field) => (e) => setPasswords({ ...passwords, [field]: e.target.value });

  if (!user) return null;

  return (
    <div className="dashboard-page">

      <StudentSidebar user={user} />

      {/* Main Content */}
      <div className="dashboard-main">

        <div className="dashboard-welcome">
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <div className="profile-grid">

          {/* Profile Info */}
          <div className="profile-card">
            <div className="profile-avatar-section">
              <div className="profile-avatar">{isAdmin(user) ? '🛠️' : '👨‍🎓'}</div>
              <h3>{user.fullName}</h3>
              <p>{isAdmin(user) ? 'Admin' : 'Student'}</p>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <h3>Personal Information</h3>
              <div className="form-group">
                <label htmlFor="profile-name">Full Name</label>
                <input id="profile-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} required />
              </div>

              <div className="form-group">
                <label htmlFor="profile-email">Email Address</label>
                <input id="profile-email" type="email" value={user.email || ''} readOnly disabled />
              </div>

              <button type="submit" className="btn-save" disabled={savingName || !fullName.trim() || fullName.trim() === user.fullName}>
                {savingName ? 'Saving...' : 'Save changes'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="password-card">
            <h3>Change Password</h3>
            <form className="profile-form" onSubmit={handlePasswordSubmit}>

              <div className="form-group">
                <label htmlFor="pw-current">Current Password</label>
                <input id="pw-current" type="password" placeholder="Enter current password" value={passwords.current} onChange={setPw('current')} autoComplete="current-password" required />
              </div>

              <div className="form-group">
                <label htmlFor="pw-new">New Password</label>
                <input id="pw-new" type="password" placeholder="At least 6 characters" value={passwords.next} onChange={setPw('next')} autoComplete="new-password" minLength={6} required />
              </div>

              <div className="form-group">
                <label htmlFor="pw-confirm">Confirm New Password</label>
                <input id="pw-confirm" type="password" placeholder="Confirm new password" value={passwords.confirm} onChange={setPw('confirm')} autoComplete="new-password" minLength={6} required />
              </div>

              <button type="submit" className="btn-save" disabled={savingPassword}>
                {savingPassword ? 'Changing...' : 'Change Password'}
              </button>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;