import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../../utils/api';
import { useToast } from '../../components/common/Toast.jsx';
import { LoadingState, EmptyState } from '../../components/common/States.jsx';
import '../styles/student/Quiz.css';

// Practice quiz: one timer for the whole quiz, free movement between questions,
// and a question map. It is practice only and does not affect the certificate.

const formatTime = (total) => {
  const s = Math.max(0, total);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

const Quiz = () => {
  const showToast = useToast();
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    // Start fresh when the course changes without the page unmounting.
    setLoading(true);
    setError(false);
    setQuiz(null);
    setCurrent(0);
    setAnswers([]);
    setConfirming(false);
    setResult(null);
    submittedRef.current = false;

    apiFetch(`/api/courses/${id}/quiz`)
      .then(res => {
        if (!res.ok) throw new Error('Quiz not found');
        return res.json();
      })
      .then(data => {
        setQuiz(data);
        setAnswers(Array(data.questions.length).fill(null));
        setTimeLeft(data.timeLimitSeconds);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [id]);

  const submit = useCallback(async (finalAnswers, timedOut = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setConfirming(false);
    setSubmitting(true);
    try {
      const response = await apiFetch(`/api/quizzes/${quiz.id}/attempts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers.map(a => (a === null ? -1 : a)) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not submit the quiz');
      setResult({ ...data, timedOut });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      submittedRef.current = false;
      showToast(err.message || 'Could not submit the quiz. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [quiz, showToast]);

  // One countdown for the whole quiz; submits what has been answered when it reaches zero.
  const running = !!quiz && !result;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && timeLeft === 0 && quiz.timeLimitSeconds > 0) submit(answers, true);
  }, [running, timeLeft, quiz, answers, submit]);

  if (loading) return <div className="quiz-page" style={{ padding: '2rem' }}><LoadingState label="Loading quiz..." /></div>;
  if (error || !quiz) {
    return (
      <div className="quiz-page" style={{ padding: '2rem' }}>
        <EmptyState
          icon="📝"
          title="No quiz for this course yet"
          text="Your trainer has not added a practice quiz here. Keep reading the lessons and check back later."
          action="Back to the course"
          to={`/course/${id}`}
        />
      </div>
    );
  }

  const total = quiz.questions.length;
  const answeredCount = answers.filter(a => a !== null).length;

  if (result) {
    const passed = result.passed;
    return (
      <div className="quiz-page">
        <div className="quiz-result">
          <div className="result-icon">{passed ? '🎉' : '📚'}</div>
          <h2>{passed ? 'You passed!' : 'Keep practising'}</h2>
          {result.timedOut && <p className="result-note">Time ran out, so your answers were sent automatically.</p>}
          <p className="result-score">{result.score}%</p>
          <p className="result-status">
            {result.correct} of {result.total} correct · pass mark {quiz.passScorePercent}%
          </p>
          <div className="result-actions">
            <button className="btn-retry" onClick={() => window.location.reload()}>Try again</button>
            <button className="btn-next-chapter" onClick={() => navigate(`/course/${id}`)}>Back to the course</button>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[current];
  const choose = (index) => {
    const next = [...answers];
    next[current] = index;
    setAnswers(next);
  };
  const lowTime = timeLeft <= 300;

  return (
    <div className="quiz-page">
      <div className="quiz-container">

        <div className="quiz-header">
          <div>
            <Link to={`/course/${id}`} className="quiz-back">← {quiz.courseTitle}</Link>
            <h2>{quiz.chapter || 'Practice Quiz'}</h2>
          </div>
          <span className={`quiz-timer ${lowTime ? 'low' : ''}`} role="timer" aria-label="Time left">
            ⏱ {formatTime(timeLeft)}
          </span>
        </div>

        <div className="quiz-progress-row">
          <span className="quiz-progress">Question {current + 1} of {total}</span>
          <span className="quiz-progress">{answeredCount} answered</span>
        </div>
        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${(answeredCount / total) * 100}%` }}></div>
        </div>

        <div className="quiz-question">
          <h3>{question.text}</h3>
        </div>

        <div className="quiz-options" role="radiogroup" aria-label={`Answers for question ${current + 1}`}>
          {question.options.map((option, index) => (
            <button
              key={index}
              role="radio"
              aria-checked={answers[current] === index}
              className={`quiz-option ${answers[current] === index ? 'selected' : ''}`}
              onClick={() => choose(index)}
            >
              <span className="option-letter">{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          ))}
        </div>

        <div className="quiz-footer quiz-nav">
          <button className="btn-quiz-prev" onClick={() => setCurrent(current - 1)} disabled={current === 0}>
            ← Previous
          </button>
          {current + 1 < total ? (
            <button className="btn-next" onClick={() => setCurrent(current + 1)}>Next →</button>
          ) : (
            <button className="btn-next" onClick={() => setConfirming(true)} disabled={submitting}>
              Finish quiz
            </button>
          )}
        </div>

        <div className="quiz-map" aria-label="Jump to a question">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              className={`quiz-map-dot ${answers[i] !== null ? 'done' : ''} ${i === current ? 'current' : ''}`}
              onClick={() => setCurrent(i)}
              aria-label={`Question ${i + 1}${answers[i] !== null ? ', answered' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="quiz-submit-row">
          <button className="btn-quiz-finish" onClick={() => setConfirming(true)} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit quiz'}
          </button>
        </div>

        {confirming && (
          <div className="quiz-confirm" role="alertdialog" aria-label="Submit the quiz?">
            <p>
              {answeredCount < total
                ? `You have answered ${answeredCount} of ${total} questions. Unanswered questions count as wrong.`
                : 'You have answered every question.'}{' '}
              Submit now?
            </p>
            <div className="quiz-confirm-actions">
              <button className="btn-quiz-prev" onClick={() => setConfirming(false)}>Keep going</button>
              <button className="btn-next" onClick={() => submit(answers)} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Quiz;
