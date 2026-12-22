import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useToast } from '../../components/common/Toast.jsx';
import { ErrorState, LoadingState } from '../../components/common/States.jsx';
import {
  getAllCertificates, approveCertificate, rejectCertificate, revokeCertificate, verifyCertificate, toCertificate,
} from '../../data/certificates';
import { api } from '../../utils/api';
import '../styles/admin/ManageCertificates.css';

const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
const formatTime = (isoString) =>
  new Date(isoString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

// Undo a revoke: the same certificate and code become valid again.
const restoreCertificate = async (id) => toCertificate(await api(`/api/admin/certificates/${id}/restore`, { method: 'POST' }));
// Undo a rejection: the request goes back to "Waiting for verification".
const reopenRequest = async (id) => toCertificate(await api(`/api/admin/certificates/${id}/reopen`, { method: 'POST' }));

const STATUS_LABEL = { VALID: 'Valid', REVOKED: 'Revoked', REJECTED: 'Rejected' };

const ManageCertificates = () => {
  const showToast = useToast();

  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(null);
  const [openFlags, setOpenFlags] = useState(null);
  const [search, setSearch] = useState('');
  const [verifyId, setVerifyId] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyNotFound, setVerifyNotFound] = useState(false);

  const refresh = useCallback(() => {
    setLoadError('');
    return getAllCertificates()
      .then(setAll)
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const pending = all.filter((c) => c.status === 'PENDING');
  const reviewed = all.filter((c) => c.status !== 'PENDING');
  const filtered = reviewed.filter((c) =>
    [c.studentName, c.certificateCode || '', c.courseName].some((v) => v.toLowerCase().includes(search.toLowerCase()))
  );

  const act = async (id, action, success) => {
    setBusy(id);
    try {
      const cert = await action(id);
      await refresh();
      showToast(success(cert), 'success');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleApprove = (req) =>
    act(req.id, approveCertificate, (cert) => `Certificate ${cert.certificateCode} issued to ${req.studentName}.`);

  const handleReject = (req) =>
    act(req.id, rejectCertificate, () => `Attempt by ${req.studentName} was not verified.`);

  const handleRevoke = (id) => {
    if (!window.confirm('Are you sure you want to revoke this certificate?')) return;
    act(id, revokeCertificate, (cert) => `Certificate ${cert.certificateCode} revoked.`);
  };

  const handleRestore = (id) =>
    act(id, restoreCertificate, (cert) => `Certificate ${cert.certificateCode} is valid again.`);

  const handleReopen = (cert) =>
    act(cert.id, reopenRequest, () => `${cert.studentName}'s attempt is back in "Waiting for verification".`);

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const found = await verifyCertificate(verifyId);
      setVerifyResult({ ...found, courseName: found.courseTitle });
      setVerifyNotFound(false);
    } catch {
      setVerifyResult(null);
      setVerifyNotFound(true);
    }
  };

  return (
    <div className="admin-page">

      <AdminSidebar />

      {/* Main Content */}
      <div className="admin-main">

        <div className="admin-welcome">
          <h1>Manage Certificates</h1>
          <p>Review proctored exam attempts, issue certificates and verify them</p>
        </div>

        {loading && <LoadingState label="Loading certificates..." />}
        {loadError && <ErrorState text={loadError} onRetry={refresh} />}

        {/* Pending verification */}
        <div className="admin-section pending-section">
          <div className="pending-header">
            <h2>⏳ Waiting for verification</h2>
            <span className="pending-count">{pending.length}</span>
          </div>
          {pending.length === 0 ? (
            <p className="pending-empty">No attempts to review. Students who pass a final exam appear here.</p>
          ) : (
            <div className="pending-list">
              {pending.map((req) => (
                <div className="pending-card" key={req.id}>
                  <div className="pending-main">
                    <div className="student-info">
                      <span className="student-avatar">👤</span>
                      <div>
                        <p className="student-name">{req.studentName}</p>
                        <p className="student-email">{req.studentEmail}</p>
                      </div>
                    </div>
                    <div className="pending-meta">
                      <p className="pending-course">{req.courseName}</p>
                      <p>Score <strong>{req.score}%</strong> · Grade {req.grade} · {formatDate(req.requestedAt)}</p>
                    </div>
                    <button
                      className={`flag-chip ${req.flags.length ? 'has-flags' : 'clean'}`}
                      onClick={() => setOpenFlags(openFlags === req.id ? null : req.id)}
                      disabled={!req.flags.length}
                    >
                      {req.flags.length ? `🚩 ${req.flags.length} flag(s) ${openFlags === req.id ? '▲' : '▼'}` : '✓ Clean attempt'}
                    </button>
                    <div className="action-buttons">
                      <button className="btn-approve" onClick={() => handleApprove(req)} disabled={busy === req.id}>✅ Approve</button>
                      <button className="btn-delete" onClick={() => handleReject(req)} disabled={busy === req.id}>✖ Reject</button>
                    </div>
                  </div>
                  {openFlags === req.id && (
                    <ul className="flag-timeline">
                      {req.flags.map((f) => (
                        <li key={`${f.at}-${f.type}-${f.examTime}`}>
                          <span className="flag-time">{f.examTime}</span>
                          <span className="flag-label">{f.label}</span>
                          <span className="flag-clock">{formatTime(f.at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verify Section */}
        <div className="verify-section">
          <h2>🔍 Verify Certificate</h2>
          <form className="verify-form" onSubmit={handleVerify}>
            <input
              type="text"
              placeholder="Enter Certificate ID (e.g. TS-2026-0001)"
              value={verifyId}
              onChange={(e) => setVerifyId(e.target.value)}
              required
            />
            <button type="submit" className="btn-verify">Verify</button>
          </form>

          {(verifyResult || verifyNotFound) && (
            <div className={`verify-result ${verifyResult ? verifyResult.status.toLowerCase() : 'notfound'}`}>
              {verifyResult ? (
                <>
                  <span className="verify-icon">{verifyResult.status === 'VALID' ? '✅' : '❌'}</span>
                  <div>
                    <h4>{verifyResult.status === 'VALID' ? 'Certificate is Valid!' : 'Certificate has been Revoked!'}</h4>
                    <p><strong>{verifyResult.studentName}</strong> — {verifyResult.courseName} — Grade {verifyResult.grade}</p>
                    <p>Issued on: {formatDate(verifyResult.issuedAt)}</p>
                  </div>
                </>
              ) : (
                <>
                  <span className="verify-icon">❌</span>
                  <div>
                    <h4>Certificate Not Found!</h4>
                    <p>No certificate found with ID: {verifyId}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="students-toolbar">
          <input
            type="text"
            placeholder="Search by student, course or certificate ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="students-search"
          />
          <span className="students-count">{filtered.length} reviewed</span>
        </div>

        {/* Certificates Table */}
        <div className="admin-section">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Flags</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan="9" className="table-empty">No certificates issued yet.</td></tr>
                )}
                {filtered.map((cert) => (
                  <tr key={cert.id}>
                    <td className="cert-id">{cert.certificateCode || '—'}</td>
                    <td>
                      <div className="student-info">
                        <span className="student-avatar">👤</span>
                        <div>
                          <p className="student-name">{cert.studentName}</p>
                          <p className="student-email">{cert.studentEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td>{cert.courseName}</td>
                    <td><strong>{cert.score}%</strong></td>
                    <td>
                      <span className={`grade-badge ${cert.grade.toLowerCase()}`}>{cert.grade}</span>
                    </td>
                    <td className={cert.flags.length ? 'flags-cell red' : 'flags-cell'}>{cert.flags.length}</td>
                    <td>{formatDate(cert.issuedAt || cert.reviewedAt || cert.requestedAt)}</td>
                    <td>
                      <span className={`status-badge ${cert.status.toLowerCase()}`}>{STATUS_LABEL[cert.status]}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {cert.certificateCode && (
                          <Link to={`/certificate/${cert.certificateCode}`} className="btn-view">👁️ View</Link>
                        )}
                        {cert.status === 'VALID' && (
                          <button className="btn-delete" onClick={() => handleRevoke(cert.id)}>🚫 Revoke</button>
                        )}
                        {cert.status === 'REJECTED' && (
                          <button className="btn-restore" onClick={() => handleReopen(cert)} disabled={busy === cert.id}>
                            ↩️ Undo reject
                          </button>
                        )}
                        {cert.status === 'REVOKED' && (
                          <button className="btn-restore" onClick={() => handleRestore(cert.id)} disabled={busy === cert.id}>
                            ↩️ Restore
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ManageCertificates;
