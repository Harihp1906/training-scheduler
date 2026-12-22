// The signed-in user and their token, kept in localStorage so a page refresh stays signed in.
const USER_KEY = 'user';
const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function getUser() {
  try {
    return getToken() ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
}

export const isAdmin = (user = getUser()) => user?.role?.toLowerCase() === 'admin';

// Tells the navbar and other listeners that the user signed in, out, or changed their name.
const notify = () => window.dispatchEvent(new Event('ts-auth'));

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

export function updateStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notify();
}
