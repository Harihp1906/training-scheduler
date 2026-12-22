import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../utils/api';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States.jsx';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useToast } from '../../components/common/Toast.jsx';
import '../styles/admin/Messages.css';

const FILTERS = [
  { key: 'new', label: 'New' },
  { key: 'handled', label: 'Handled' },
  { key: 'all', label: 'All' },
];

const formatWhen = (iso) => new Date(iso).toLocaleString(undefined, {
  day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

// Messages sent through the public Contact form, newest first.
const Messages = () => {
  const showToast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState('new');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    api('/api/admin/messages')
      .then(setMessages)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => ({
    new: messages.filter((m) => !m.handled).length,
    handled: messages.filter((m) => m.handled).length,
    all: messages.length,
  }), [messages]);

  const shown = messages.filter((m) => (filter === 'all' ? true : filter === 'new' ? !m.handled : m.handled));

  const setHandled = async (m, handled) => {
    setBusyId(m.id);
    try {
      const updated = await api(`/api/admin/messages/${m.id}/handled`, { method: 'PUT', body: { handled } });
      setMessages((list) => list.map((x) => (x.id === m.id ? updated : x)));
      showToast(handled ? `Marked ${m.name}'s message as handled.` : `${m.name}'s message is back in New.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (m) => {
    setBusyId(m.id);
    try {
      await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
      setMessages((list) => list.filter((x) => x.id !== m.id));
      showToast('Message deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
      setConfirmDelete(null);
    }
  };

  return (
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-main">
        <div className="admin-welcome">
          <h1>Messages</h1>
          <p>What visitors and students sent through the Contact page</p>
        </div>

        {loading && <LoadingState label="Loading messages..." />}
        {!loading && loadError && (
          <ErrorState text="Could not reach the server. Check that the backend is running, then try again." onRetry={load} />
        )}

        {!loading && !loadError && (
          <div className="msg-wrap">
            <div className="msg-filters" role="tablist" aria-label="Filter messages">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  className={`msg-filter ${filter === f.key ? 'active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                  <span className="msg-filter-count">{counts[f.key]}</span>
                </button>
              ))}
            </div>

            {shown.length === 0 ? (
              <EmptyState
                icon={filter === 'new' ? '📭' : '🗂️'}
                title={filter === 'new' ? 'No new messages' : filter === 'handled' ? 'Nothing handled yet' : 'No messages yet'}
                text={filter === 'new' ? 'New messages from the Contact page will appear here.' : 'Messages from the Contact page will appear here.'}
              />
            ) : (
              <ul className="msg-list">
                {shown.map((m) => (
                  <li key={m.id} className={`msg-card ${m.handled ? 'handled' : ''}`}>
                    <div className="msg-head">
                      <span className="msg-avatar" aria-hidden="true">{m.name.trim().charAt(0).toUpperCase()}</span>
                      <div className="msg-from">
                        <strong>{m.name}</strong>
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message to Training Scheduler'}`)}`}>{m.email}</a>
                      </div>
                      <time className="msg-time" dateTime={m.createdAt}>{formatWhen(m.createdAt)}</time>
                    </div>

                    {m.subject && <h3 className="msg-subject">{m.subject}</h3>}
                    <p className="msg-body">{m.message}</p>

                    <div className="msg-actions">
                      <a
                        className="msg-btn primary"
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message to Training Scheduler'}`)}`}
                      >
                        ✉️ Reply by email
                      </a>
                      <button type="button" className="msg-btn" disabled={busyId === m.id} onClick={() => setHandled(m, !m.handled)}>
                        {m.handled ? '↩️ Mark as new' : '✅ Mark handled'}
                      </button>
                      {confirmDelete === m.id ? (
                        <span className="msg-confirm">
                          Delete for good?
                          <button type="button" className="msg-btn danger" disabled={busyId === m.id} onClick={() => remove(m)}>Delete</button>
                          <button type="button" className="msg-btn" onClick={() => setConfirmDelete(null)}>Cancel</button>
                        </span>
                      ) : (
                        <button type="button" className="msg-btn ghost" onClick={() => setConfirmDelete(m.id)}>🗑️ Delete</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
