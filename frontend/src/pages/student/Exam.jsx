import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse } from '../../data/learning';
import { getEligibility, startExam, sendFlag, submitExam } from '../../data/certificates';
import useProctor from '../../utils/useProctor';
import { ErrorState, LoadingState } from '../../components/common/States.jsx';
import '../styles/student/Exam.css';

const fmt = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
// These count as warnings; reaching the limit ends the exam as a failed attempt. Other flags are only recorded.
export const WARNING_TYPES = ['fullscreen', 'headset', 'phone'];

const secondsUntil = (iso) => Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 1000));

const BLOCKED = {
  enroll: () => ['Enroll first', 'Enroll in this course and read every lesson to unlock the final exam.'],
  lessons: (e) => ['Finish the course first', `You have read ${e.lessonsRead} of ${e.totalLessons} lessons. Read every lesson to unlock the final exam.`],
  attempts: (e) => ['No attempts left', `You have used all ${e.maxAttempts} attempts for this exam.`],
  pending: () => ['Waiting for admin verification', 'You passed the exam. Your certificate will be issued once the admin verifies your attempt.'],
  certified: () => ['You already have this certificate', 'Well done! Your certificate has been issued.'],
};

const Exam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [loadError, setLoadError] = useState('');

  const proctor = useProctor();
  const [phase, setPhase] = useState('setup'); // setup | exam | done
  const [consent, setConsent] = useState(false);
  const [setupError, setSetupError] = useState('');
  const [starting, setStarting] = useState(false);
  const [exam, setExam] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState(null);
  const submitted = useRef(false);
  const flagsSent = useRef(0);
  const flagQueue = useRef(Promise.resolve());
  const [warnings, setWarnings] = useState(0);
  const ended = useRef(false);

  const { startCamera, startScreen, begin, stopAll } = proctor;

  // The warning limit was reached: the server has already closed the attempt as failed.
  const endForWarnings = useCallback((info) => {
    if (ended.current) return;
    ended.current = true;
    submitted.current = true;
    stopAll();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    navigate('/exam/terminated', {
      replace: true,
      state: {
        courseId: id,
        courseTitle: course?.title,
        maxWarnings: info.maxWarnings,
        attemptsLeft: info.attemptsLeft,
        warnings: proctor.flags.filter((f) => WARNING_TYPES.includes(f.type)),
      },
    });
  }, [id, course, navigate, proctor.flags, stopAll]);

  const loadStatus = useCallback(() => {
    setLoadError('');
    Promise.all([getCourse(id), getEligibility(id)])
      .then(([c, e]) => { setCourse(c); setEligibility(e); })
      .catch((err) => setLoadError(err.message));
  }, [id]);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  // Every proctoring flag is sent to the server as soon as it is raised, in order.
  useEffect(() => {
    if (phase !== 'exam' || !exam) return;
    const fresh = proctor.flags.slice(flagsSent.current);
    flagsSent.current = proctor.flags.length;
    fresh.forEach((f) => {
      flagQueue.current = flagQueue.current
        .then(() => sendFlag(exam.attemptId, f))
        .then((res) => {
          if (!res) return;
          setWarnings(res.warnings);
          if (res.terminated) endForWarnings(res);
        })
        .catch(() => {});
    });
  }, [phase, exam, proctor.flags, endForWarnings]);

  const [cameraAsking, setCameraAsking] = useState(false);
  const handleCamera = async () => {
    if (cameraAsking) return;
    setSetupError('');
    setCameraAsking(true);
    try { await startCamera(); } catch { setSetupError('Camera or microphone access was blocked. Allow both in your browser and try again.'); }
    finally { setCameraAsking(false); }
  };

  const handleScreen = async () => {
    setSetupError('');
    try {
      const ok = await startScreen();
      if (!ok) setSetupError('Please choose "Entire screen" — a single tab or window is not allowed.');
    } catch { setSetupError('Screen sharing was cancelled. Sharing your entire screen is required.'); }
  };

  // The server picks the questions and starts the clock (or resumes an attempt already running).
  const handleStart = async () => {
    setSetupError('');
    setStarting(true);
    try {
      const paper = await startExam(id);
      try { await document.documentElement.requestFullscreen(); } catch { /* full screen is best-effort */ }
      flagsSent.current = 0;
      setWarnings(paper.warnings || 0);
      setExam(paper);
      setTimeLeft(secondsUntil(paper.expiresAt));
      begin();
      setPhase('exam');
    } catch (err) {
      setSetupError(err.message);
    } finally {
      setStarting(false);
    }
  };

  const submit = useCallback(async () => {
    if (submitted.current || !exam) return;
    submitted.current = true;
    setSubmitting(true);
    setSubmitError('');
    // Answers go to the server keyed by question id; the server knows the right ones.
    const byQuestion = {};
    exam.questions.forEach((q, i) => { if (answers[i] !== undefined) byQuestion[q.id] = answers[i]; });
    try {
      await flagQueue.current;
      const res = await submitExam(exam.attemptId, byQuestion);
      let certificate = null;
      if (res.passed) certificate = (await getEligibility(id).catch(() => null))?.certificate || null;
      stopAll();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setResult({ ...res, certificate, flags: proctor.flags });
      setConfirming(false);
      setPhase('done');
    } catch (err) {
      if (err.status === 409 && /warnings/.test(err.message)) {
        endForWarnings({ maxWarnings: exam.maxWarnings, attemptsLeft: null });
        return;
      }
      submitted.current = false;
      setSubmitError(err.message);
      setConfirming(true);
    } finally {
      setSubmitting(false);
    }
  }, [exam, answers, id, proctor.flags, stopAll, endForWarnings]);

  // Countdown to the server's deadline; submits automatically when time runs out.
  useEffect(() => {
    if (phase !== 'exam' || !exam) return undefined;
    const t = setInterval(() => setTimeLeft(secondsUntil(exam.expiresAt)), 1000);
    return () => clearInterval(t);
  }, [phase, exam]);

  useEffect(() => {
    if (phase === 'exam' && timeLeft === 0) submit();
  }, [phase, timeLeft, submit]);

  if (loadError) return <div className="exam-page"><div className="exam-card exam-message"><ErrorState text={loadError} onRetry={loadStatus} /></div></div>;
  if (!course || !eligibility) return <div className="exam-page"><div className="exam-card exam-message"><LoadingState label="Checking your exam..." /></div></div>;

  if (phase === 'setup' && !eligibility.eligible) {
    const [title, text] = BLOCKED[eligibility.reason]?.(eligibility) || ['Exam not available', 'You cannot take this exam right now.'];
    const cert = eligibility.certificate;
    return (
      <div className="exam-page">
        <div className="exam-card exam-message">
          <div className="exam-message-icon">{eligibility.reason === 'certified' ? '🏆' : eligibility.reason === 'pending' ? '⏳' : '🔒'}</div>
          <h2>{title}</h2>
          <p>{text}</p>
          <div className="exam-message-actions">
            {cert && <Link className="exam-btn primary" to={`/certificate/${cert.certificateCode || cert.id}`}>View certificate status</Link>}
            <Link className="exam-btn" to={`/course/${course.id}`}>Back to course</Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Setup: permissions, AI calibration, consent ----------
  if (phase === 'setup') {
    const ready = proctor.cameraReady && proctor.screenReady && proctor.modelReady && proctor.calibrated && consent;
    return (
      <div className="exam-page">
        <div className="exam-card exam-setup">
          <span className="exam-kicker">Final exam · {course.title}</span>
          <h1>Set up your proctored exam</h1>
          <p className="exam-sub">
            {eligibility.questionCount} questions · {eligibility.timeLimitMinutes} minutes · pass mark {eligibility.passPercent}% ·
            {eligibility.inProgressAttemptId
              ? ` resuming attempt ${eligibility.attemptsUsed} of ${eligibility.maxAttempts}`
              : ` attempt ${eligibility.attemptsUsed + 1} of ${eligibility.maxAttempts}`}
          </p>
          <p className="exam-rule-strict">
            ⚠️ Leaving full screen, wearing headphones or earphones, or having a phone in view counts as a warning.
            {' '}{eligibility.maxWarnings} warnings end the exam: it counts as a failed attempt, no marks are shown and no certificate is issued.
          </p>

          <div className="setup-grid">
            <div className="setup-steps">
              <div className={`setup-step ${proctor.cameraReady ? 'done' : ''}`}>
                <span className="step-num">{proctor.cameraReady ? '✓' : 1}</span>
                <div>
                  <h4>Turn on your camera and microphone</h4>
                  <p>The AI watches where you look and listens for you speaking. Looking at the screen or down at your desk is fine.</p>
                  {!proctor.cameraReady && <button className="exam-btn primary" onClick={handleCamera} disabled={cameraAsking}>{cameraAsking ? 'Waiting for permission…' : 'Allow camera & mic'}</button>}
                </div>
              </div>

              <div className={`setup-step ${proctor.calibrated ? 'done' : ''}`}>
                <span className="step-num">{proctor.calibrated ? '✓' : 2}</span>
                <div>
                  <h4>AI calibration</h4>
                  <p>
                    {proctor.modelError
                      ? <span className="text-danger">{proctor.modelError}</span>
                      : !proctor.modelReady ? 'Loading the AI monitor (face, objects, headset and voice)…'
                      : !proctor.cameraReady ? 'Starts after the camera is on.'
                      : proctor.calibrated ? 'Done — your straight-ahead position is saved.'
                      : 'Sit comfortably and look straight at the screen for a few seconds.'}
                  </p>
                </div>
              </div>

              <div className={`setup-step ${proctor.screenReady ? 'done' : ''}`}>
                <span className="step-num">{proctor.screenReady ? '✓' : 3}</span>
                <div>
                  <h4>Share your entire screen</h4>
                  <p>Choose <strong>Entire screen</strong> when your browser asks. Keep it shared until you submit.</p>
                  {!proctor.screenReady && <button className="exam-btn primary" onClick={handleScreen}>Share screen</button>}
                </div>
              </div>

              <label className="setup-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  I agree to be monitored during this exam. Turning my head left, right or up, leaving the camera,
                  another person in view, a phone, headphones or earphones, a book or second device, speaking, switching tabs, leaving full
                  screen, or stopping screen sharing will be recorded with the time and shown to the admin, who
                  reviews them before issuing my certificate.
                </span>
              </label>

              {setupError && <p className="setup-error">{setupError}</p>}

              <button className="exam-btn primary big" disabled={!ready || starting} onClick={handleStart}>
                {starting ? 'Starting…' : eligibility.inProgressAttemptId ? '🎓 Resume exam' : '🎓 Start exam'}
              </button>
            </div>

            <div className="setup-preview">
              <video ref={proctor.attachVideo} autoPlay muted playsInline className="camera-feed" />
              {!proctor.cameraReady && <div className="camera-off">📷 Camera is off</div>}
              <div className="camera-status">
                <span className={`camera-dot ${proctor.cameraReady && proctor.modelReady ? 'active' : ''}`} />
                {proctor.cameraReady ? proctor.status : 'Waiting for camera'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Result ----------
  if (phase === 'done') {
    const left = result.attemptsLeft;
    return (
      <div className="exam-page">
        <div className="exam-card exam-message">
          <div className="exam-message-icon">{result.passed ? '🎉' : '😔'}</div>
          <h2>{result.passed ? 'You passed!' : 'You did not pass this time'}</h2>
          <p className="result-score">{result.score}%</p>
          <p>{result.correct} of {result.total} correct · pass mark {result.passPercent}%</p>
          {result.late && <p className="text-danger">This attempt was submitted after the time limit, so its answers were not counted.</p>}
          <p className={result.flags.length ? 'text-danger' : 'text-ok'}>
            {result.flags.length ? `${result.flags.length} proctoring flag(s) recorded` : 'No proctoring flags — clean attempt'}
          </p>
          {result.passed ? (
            <p>Your attempt has been sent to the admin. Your certificate is generated automatically once they verify it.</p>
          ) : (
            <p>{left > 0 ? `${left} attempt(s) left. Review the lessons and try again.` : 'No attempts left.'}</p>
          )}
          <div className="exam-message-actions">
            {result.certificate && <Link className="exam-btn primary" to={`/certificate/${result.certificate.id}`}>View certificate status</Link>}
            <Link className="exam-btn" to={`/course/${course.id}`}>Back to course</Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Exam ----------
  const question = exam.questions[current];
  const answered = Object.keys(answers).length;
  const isBad = !proctor.clear;

  return (
    <div className="exam-page exam-live">
      {proctor.alert && (
        <div className={`proctor-alert ${WARNING_TYPES.includes(proctor.alert.type) ? 'strike' : ''}`}>
          🚩 {proctor.alert.label} at {proctor.alert.examTime}
          {WARNING_TYPES.includes(proctor.alert.type)
            ? ` — counts as a warning (limit ${exam.maxWarnings})`
            : ' — recorded'}
        </div>
      )}

      <div className="exam-topbar">
        <div>
          <span className="exam-kicker">Final exam</span>
          <h2>{course.title}</h2>
        </div>
        <div className="exam-topbar-meta">
          <span>{answered}/{exam.questions.length} answered</span>
          <span className={`exam-warnings ${warnings > 0 ? 'has' : ''}`} title="Leaving full screen, headphones or a phone">
            ⚠️ Warnings {warnings}/{exam.maxWarnings}
          </span>
          <span className={`exam-timer ${timeLeft <= 300 ? 'urgent' : ''}`}>⏱ {fmt(timeLeft)}</span>
          <button className="exam-btn primary" onClick={() => setConfirming(true)}>Submit</button>
        </div>
      </div>

      <div className="exam-layout">
        <aside className="proctor-panel">
          <div className="proctor-cam">
            <video ref={proctor.attachVideo} autoPlay muted playsInline className="camera-feed" />
            <div className={`camera-status ${isBad ? 'bad' : ''}`}>
              <span className={`camera-dot ${isBad ? 'bad' : 'active'}`} />
              {proctor.status}
            </div>
          </div>
          <div className="proctor-checks">
            <span className={proctor.cameraReady ? 'ok' : 'bad'}>📷 Camera</span>
            <span className={proctor.screenReady ? 'ok' : 'bad'}>🖥 Screen</span>
            <span className={proctor.heard ? 'warn' : 'ok'}>🎙 {proctor.heard ? 'Voice heard' : 'Quiet'}</span>
            <span className="ok">🤖 AI monitor</span>
          </div>
          <div className="proctor-log">
            <h4>Activity log <span>{proctor.flags.length}</span></h4>
            {proctor.flags.length === 0
              ? <p className="log-empty">No issues so far. Keep looking at the screen.</p>
              : (
                <ul>
                  {[...proctor.flags].reverse().map((f) => (
                    <li key={f.at + f.type}><span className="flag-time">{f.examTime}</span>{f.label}</li>
                  ))}
                </ul>
              )}
          </div>
        </aside>

        <main className="exam-card exam-question">
          <div className="exam-progress"><div style={{ width: `${(answered / exam.questions.length) * 100}%` }} /></div>
          <span className="exam-kicker">Question {current + 1} of {exam.questions.length}</span>
          <h3 key={current}>{question.text}</h3>
          <div className="exam-options">
            {question.options.map((opt, i) => (
              <button
                key={opt}
                className={`exam-option ${answers[current] === i ? 'selected' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [current]: i }))}
              >
                <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                {opt}
              </button>
            ))}
          </div>
          <div className="exam-nav">
            <button className="exam-btn" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>❮ Previous</button>
            {current + 1 < exam.questions.length
              ? <button className="exam-btn primary" onClick={() => setCurrent((c) => c + 1)}>Next ❯</button>
              : <button className="exam-btn primary" onClick={() => setConfirming(true)}>Finish ✓</button>}
          </div>
          <div className="exam-palette">
            {exam.questions.map((_, i) => (
              <button
                key={i}
                className={`${i === current ? 'current' : ''} ${answers[i] !== undefined ? 'answered' : ''}`}
                onClick={() => setCurrent(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </main>
      </div>

      {confirming && (
        <div className="exam-modal">
          <div className="exam-card">
            <h3>Submit your exam?</h3>
            <p>
              You answered {answered} of {exam.questions.length} questions.
              {answered < exam.questions.length && ' Unanswered questions count as wrong.'}
            </p>
            {submitError && <p className="setup-error">{submitError}</p>}
            <div className="exam-message-actions">
              <button className="exam-btn" onClick={() => setConfirming(false)} disabled={submitting}>Keep working</button>
              <button className="exam-btn primary" onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : submitError ? 'Try again' : 'Submit exam'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exam;
