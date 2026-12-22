import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCertificate } from '../../data/certificates';
import { ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/student/Certificate.css';

const Certificate = () => {

  const { id } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    getCertificate(id).then(setCertificate).catch(setError);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handlePrint = () => {
    window.print();
  };

  if (error?.status === 404) return <div className="certificate-page"><p style={{ padding: '2rem' }}>Certificate not found. Double-check the certificate ID.</p></div>;
  if (error) return <div className="certificate-page"><ErrorState text={error.message} onRetry={load} /></div>;
  if (!certificate) return <div className="certificate-page"><LoadingState label="Loading certificate..." /></div>;

  if (certificate.status === 'PENDING' || certificate.status === 'REJECTED') {
    const pending = certificate.status === 'PENDING';
    return (
      <div className="certificate-page">
        <div className="certificate-actions cert-status-card">
          <div className="cert-status-icon">{pending ? '⏳' : '❌'}</div>
          <h2>{pending ? 'Waiting for admin verification' : 'Attempt not verified'}</h2>
          <p>
            {pending
              ? `You passed ${certificate.courseName} with ${certificate.score}%. The admin is reviewing your proctored attempt. Your certificate will be generated here automatically once it is approved.`
              : `The admin did not approve your ${certificate.courseName} exam attempt. You can retake the exam if you have attempts left.`}
          </p>
          <p className="cert-request-id">Request #{certificate.id}</p>
          <Link className="btn-print" to={`/course/${certificate.courseId}`}>Back to course</Link>
        </div>
      </div>
    );
  }

  const completionDate = new Date(certificate.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  const isRevoked = certificate.status === 'REVOKED';

  return (
    <div className="certificate-page">

      <div className="certificate-actions no-print">
        <h2>{isRevoked ? 'This Certificate Has Been Revoked' : 'Your Certificate'}</h2>
        <p>{isRevoked ? 'This certificate is no longer valid.' : 'Congratulations on completing the course!'}</p>
        {!isRevoked && (
          <button className="btn-print" onClick={handlePrint}>
            🖨️ Print Certificate
          </button>
        )}
      </div>

      {/* Certificate */}
      <div className="certificate-wrapper">
        <div className="certificate">

          {/* Border */}
          <div className="certificate-border">

            {/* Header */}
            <div className="certificate-header">
              <div className="certificate-logo">🎓</div>
              <h1>Training Scheduler</h1>
              <p className="certificate-subtitle">Certificate of Completion</p>
            </div>

            {/* Divider */}
            <div className="certificate-divider"></div>

            {/* Body */}
            <div className="certificate-body">
              <p className="cert-text">This is to certify that</p>
              <h2 className="cert-name">{certificate.studentName}</h2>
              <p className="cert-text">has successfully completed the course</p>
              <h3 className="cert-course">"{certificate.courseName}"</h3>
              <p className="cert-text">with a score of <strong>{certificate.score}%</strong> — Grade: <strong>{certificate.grade}</strong></p>
            </div>

            {/* Divider */}
            <div className="certificate-divider"></div>

            {/* Footer */}
            <div className="certificate-footer">
              <div className="cert-footer-item">
                <p className="cert-label">Date of Completion</p>
                <p className="cert-value">{completionDate}</p>
              </div>
              <div className="cert-seal">🏆</div>
              <div className="cert-footer-item">
                <p className="cert-label">Certificate ID</p>
                <p className="cert-value">{certificate.certificateCode}</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Verify Section */}
      <div className="certificate-verify no-print">
        <h3>Verify this Certificate</h3>
        <p>Anyone can check this certificate is genuine with the ID below, on the public verify page:</p>
        <div className="verify-id">
          <span>{certificate.certificateCode}</span>
        </div>
        <p>
          <Link to={`/verify/${certificate.certificateCode}`}>
            {window.location.origin}/verify/{certificate.certificateCode}
          </Link>
        </p>
      </div>

    </div>
  );
}

export default Certificate;
