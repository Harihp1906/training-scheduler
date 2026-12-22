import { Link } from 'react-router-dom';
import '../styles/common/States.css';

// Shared loading / empty / error states so every page looks the same while waiting.

export const LoadingState = ({ label = 'Loading…', rows = 3 }) => (
  <div className="state-loading" role="status" aria-live="polite">
    <span className="sr-only">{label}</span>
    {Array.from({ length: rows }, (_, i) => (
      <div className="skeleton-row" key={i} style={{ animationDelay: `${i * 0.12}s` }}>
        <div className="skeleton skeleton-avatar" />
        <div className="skeleton-lines">
          <div className="skeleton skeleton-line" style={{ width: `${70 - i * 12}%` }} />
          <div className="skeleton skeleton-line short" />
        </div>
      </div>
    ))}
  </div>
);

export const EmptyState = ({ icon = '📭', title, text, action, to }) => (
  <div className="state-box">
    <div className="state-icon">{icon}</div>
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action && to && <Link to={to} className="state-action">{action}</Link>}
  </div>
);

export const ErrorState = ({
  title = 'Could not load this page',
  text = 'The server did not respond. Check your connection and try again.',
  onRetry,
}) => (
  <div className="state-box state-error" role="alert">
    <div className="state-icon">⚠️</div>
    <h3>{title}</h3>
    <p>{text}</p>
    {onRetry && <button type="button" className="state-action" onClick={onRetry}>Try again</button>}
  </div>
);
