import { clearSession, getToken, saveSession } from './auth';

export const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// When the backend rejects the saved token (expired, or left over from an old version), sign out.
// The request is retried without it, so public pages keep working; only pages that really need
// a sign-in send the user to the login page.
let redirecting = false;
function toLogin() {
  if (!redirecting && !window.location.pathname.startsWith('/login')) {
    redirecting = true;
    window.location.assign('/login?expired=1');
  }
}

const NO_TOKEN = ['/api/auth/login', '/api/auth/register', '/api/auth/forgot-password', '/api/auth/reset-password'];

// A sign-in lasts 48 hours from its last renewal. While the site is in use, swap the token for a fresh one
// at most once an hour, so students are signed out only after 48 hours away.
const RENEW_AFTER_MS = 60 * 60 * 1000;
let renewing = false;
function issuedAt(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.iat * 1000;
  } catch {
    return Date.now();
  }
}
function renewIfOld(token) {
  if (renewing || Date.now() - issuedAt(token) < RENEW_AFTER_MS) return;
  renewing = true;
  fetch(`${BASE_URL}/api/auth/refresh`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => { if (data?.token && getToken() === token) saveSession(data.token, data.user); })
    .catch(() => {})
    .finally(() => { renewing = false; });
}

// Thin wrapper around fetch: same signature, prefixes the backend URL and attaches the token.
export async function apiFetch(path, options = {}) {
  const token = NO_TOKEN.includes(path) ? null : getToken();
  const send = (withToken) => {
    const headers = { ...options.headers };
    if (withToken) headers.Authorization = `Bearer ${withToken}`;
    return fetch(`${BASE_URL}${path}`, { ...options, headers });
  };
  const res = await send(token);
  if (token && res.ok) renewIfOld(token);
  if (res.status !== 401 || !token) return res;
  clearSession();
  const retry = await send(null);
  if (retry.status === 401) toLogin();
  return retry;
}

// An error with a message that is fine to show to the user.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// JSON helper: api('/api/x'), api('/api/x', { method: 'POST', body: {...} }).
// Resolves to the parsed body (or null for 204) and throws ApiError otherwise.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await apiFetch(path, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running and try again.', 0);
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  return data;
}
