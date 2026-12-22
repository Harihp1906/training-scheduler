import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { verifyCertificate } from '../../data/certificates';
import '../styles/public/VerifyCertificate.css';

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

// Public page: anyone (an employer, for example) can check that a certificate code is genuine.
const VerifyCertificate = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(code || '');
  const [state, setState] = useState({ status: code ? 'loading' : 'idle' });

  useEffect(() => {
    if (!code) { setState({ status: 'idle' }); return undefined; }
    let alive = true;
    setInput(code);
    setState({ status: 'loading' });
    verifyCertificate(code)
      .then((cert) => { if (alive) setState({ status: 'found', cert }); })
      .catch((err) => { if (alive) setState({ status: err.status === 404 ? 'notfound' : 'error', message: err.message }); });
    return () => { alive = false; };
  }, [code]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = input.trim().toUpperCase();
    if (value) navigate(`/verify/${encodeURIComponent(value)}`);
  };

  const { status, cert } = state;
  const valid = cert?.status === 'VALID';

  return (
    <div className="verify-page">
      <div className="verify-card">
        <span className="verify-kicker">Certificate check</span>
        <h1>Verify a certificate</h1>
        <p className="verify-intro">Enter the certificate ID printed on a Training Scheduler certificate to confirm it is genuine.</p>

        <form className="verify-page-form" onSubmit={handleSubmit}>
          <label htmlFor="verify-code" className="sr-only">Certificate ID</label>
          <input
            id="verify-code"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. TS-2026-0001"
            autoComplete="off"
            spellCheck="false"
            required
          />
          <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Checking…' : 'Verify'}</button>
        </form>

        <div aria-live="polite">
          {status === 'found' && (
            <div className={`verify-outcome ${valid ? 'ok' : 'bad'}`}>
              <div className="verify-outcome-icon">{valid ? '✅' : '🚫'}</div>
              <div>
                <h2>{valid ? 'This certificate is genuine' : 'This certificate has been revoked'}</h2>
                <dl>
                  <dt>Awarded to</dt><dd>{cert.studentName}</dd>
                  <dt>Course</dt><dd>{cert.courseTitle}</dd>
                  <dt>Grade</dt><dd>{cert.grade}</dd>
                  <dt>Issued on</dt><dd>{formatDate(cert.issuedAt)}</dd>
                  <dt>Certificate ID</dt><dd className="mono">{cert.code}</dd>
                </dl>
              </div>
            </div>
          )}
          {status === 'notfound' && (
            <div className="verify-outcome bad">
              <div className="verify-outcome-icon">❌</div>
              <div>
                <h2>No certificate found</h2>
                <p>There is no issued certificate with the ID <span className="mono">{code}</span>. Check the ID for typos.</p>
              </div>
            </div>
          )}
          {status === 'error' && (
            <div className="verify-outcome bad">
              <div className="verify-outcome-icon">⚠️</div>
              <div>
                <h2>Could not check right now</h2>
                <p>{state.message}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificate;
