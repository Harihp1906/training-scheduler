import { Link, useLocation } from 'react-router-dom';
import '../styles/student/ExamTerminated.css';

// Shown when an exam is ended for reaching the warning limit (leaving full screen, headphones, a phone).
// The server has already closed the attempt as failed: no marks, no certificate.
const ExamTerminated = () => {
  const { state } = useLocation();
  const warnings = state?.warnings || [];
  const maxWarnings = state?.maxWarnings || 3;
  const attemptsLeft = state?.attemptsLeft;
  const courseId = state?.courseId;

  return (
    <div className="terminated-page">
      <div className="terminated-container">

        <div className="terminated-icon" aria-hidden="true">❌</div>

        <h1>Exam Ended</h1>
        <p className="terminated-reason">
          {state?.courseTitle ? `Your ${state.courseTitle} exam` : 'Your exam'} was ended because you received {maxWarnings} warnings.
          It counts as a failed attempt: no marks are shown and no certificate is issued.
        </p>

        {warnings.length > 0 && (
          <div className="terminated-warnings">
            <h3>Warnings received</h3>
            <div className="warning-items">
              {warnings.map((w, i) => (
                <div className="terminated-warning-item" key={`${w.type}-${w.at ?? i}`}>
                  <span aria-hidden="true">⚠️</span>
                  <p>Warning {i + 1}: {w.label}{w.examTime ? ` at ${w.examTime}` : ''}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="terminated-info">
          <h3>What happens now?</h3>
          <div className="info-items">
            <div className="info-item">
              <span aria-hidden="true">📋</span>
              <p>This attempt and its warnings are recorded and shown to the admin.</p>
            </div>
            <div className="info-item">
              <span aria-hidden="true">🔁</span>
              <p>
                {attemptsLeft == null
                  ? 'You can take the exam again if you have attempts left.'
                  : attemptsLeft > 0
                    ? `You have ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left. Stay in full screen, with no headphones and no phone, next time.`
                    : 'You have no attempts left for this exam.'}
              </p>
            </div>
            <div className="info-item">
              <span aria-hidden="true">📧</span>
              <p>Contact support if you believe this was a mistake.</p>
            </div>
          </div>
        </div>

        <div className="terminated-actions">
          {courseId
            ? <Link className="btn-go-dashboard" to={`/course/${courseId}`}>Back to course</Link>
            : <Link className="btn-go-dashboard" to="/dashboard">Go to Dashboard</Link>}
          <Link className="btn-contact-support" to="/contact">Contact Support</Link>
        </div>

      </div>
    </div>
  );
};

export default ExamTerminated;
