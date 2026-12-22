import { useNavigate, useParams } from 'react-router-dom';
import '../styles/student/ExamInstructions.css';

const ExamInstructions = () => {

  const navigate = useNavigate();
  const { id } = useParams();

  const handleStartExam = () => {
    navigate(`/exam/${id}`);
  };

  return (
    <div className="instructions-page">
      <div className="instructions-container">

        <div className="instructions-header">
          <h1>🎓 Final Exam</h1>
          <p>Please read all instructions carefully before starting</p>
        </div>

        {/* Rules */}
        <div className="instructions-section">
          <h2>📋 Exam Rules</h2>
          <div className="rules-grid">
            <div className="rule-card">
              <span className="rule-icon">⏱</span>
              <div>
                <h4>Time Limit</h4>
                <p>50 questions in 60 minutes. The exam submits itself when the time runs out.</p>
              </div>
            </div>
            <div className="rule-card">
              <span className="rule-icon">🔀</span>
              <div>
                <h4>Random Questions</h4>
                <p>Questions are picked and shuffled for every attempt, and so are the answers.</p>
              </div>
            </div>
            <div className="rule-card">
              <span className="rule-icon">🧭</span>
              <div>
                <h4>Move Freely</h4>
                <p>Go back and change answers any time before you submit.</p>
              </div>
            </div>
            <div className="rule-card">
              <span className="rule-icon">🔁</span>
              <div>
                <h4>Limited Attempts</h4>
                <p>You only have 3 attempts to pass the final exam.</p>
              </div>
            </div>
            <div className="rule-card">
              <span className="rule-icon">✅</span>
              <div>
                <h4>Passing Score</h4>
                <p>Score at least 70% to pass. Unlocks after you read every lesson.</p>
              </div>
            </div>
            <div className="rule-card">
              <span className="rule-icon">🏆</span>
              <div>
                <h4>Certificate</h4>
                <p>When the admin verifies your attempt, your certificate is generated automatically.</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Proctoring */}
        <div className="instructions-section proctoring-section">
          <h2>🤖 AI Proctoring System</h2>
          <p className="proctoring-intro">An AI watches your camera, and you share your entire screen. Looking straight at the screen or down at your desk is fine. Each of these is flagged in red with the time it happened:</p>

          <div className="warning-list">
            <div className="warning-item">
              <span className="warning-icon">⚠️</span>
              <div>
                <h4>Turning Left, Right or Up</h4>
                <p>Keep facing the screen. Turning your head away is flagged.</p>
              </div>
            </div>
            <div className="warning-item">
              <span className="warning-icon">⚠️</span>
              <div>
                <h4>Face Missing or Extra Faces</h4>
                <p>Stay in view, and make sure nobody else is in the frame.</p>
              </div>
            </div>
            <div className="warning-item">
              <span className="warning-icon">⚠️</span>
              <div>
                <h4>Tab Switching</h4>
                <p>Switching tabs, leaving the window or leaving full screen is flagged.</p>
              </div>
            </div>
            <div className="warning-item">
              <span className="warning-icon">⚠️</span>
              <div>
                <h4>Screen Sharing Stopped</h4>
                <p>Keep your entire screen shared and your camera on until you submit.</p>
              </div>
            </div>
            <div className="warning-item">
              <span className="warning-icon">⚠️</span>
              <div>
                <h4>Phones, Headphones or Speaking</h4>
                <p>No mobile phone, headphones or earphones, and no talking. Background noise is fine.</p>
              </div>
            </div>
          </div>

          <div className="termination-notice">
            <span>❌</span>
            <p>
              <strong>Leaving full screen, wearing headphones or earphones, or having a phone in view each count as a warning.
              3 warnings end the exam at once:</strong> it counts as a failed attempt, no marks are shown and no certificate is issued.
              Every other flag is shown to the admin, who reviews your attempt before issuing the certificate.
            </p>
          </div>
        </div>

        {/* Setup Checklist */}
        <div className="instructions-section">
          <h2>✅ Before You Start</h2>
          <div className="checklist">
            <div className="check-item">
              <span>💡</span>
              <p>Sit in a well lit room so your face is clearly visible</p>
            </div>
            <div className="check-item">
              <span>🎥</span>
              <p>Make sure your camera is working properly</p>
            </div>
            <div className="check-item">
              <span>🔇</span>
              <p>Find a quiet place with no distractions</p>
            </div>
            <div className="check-item">
              <span>🌐</span>
              <p>Ensure you have a stable internet connection</p>
            </div>
            <div className="check-item">
              <span>👤</span>
              <p>Make sure you are alone in the room</p>
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div className="instructions-footer">
          <p>Next you will turn on your camera, share your screen and agree to be monitored.</p>
          <button className="btn-start-exam" onClick={handleStartExam}>
            🎓 Continue to Setup
          </button>
        </div>

      </div>
    </div>
  );
}

export default ExamInstructions;