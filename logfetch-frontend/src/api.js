const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

let unauthorizedHandler = null;

// AuthContext registers a callback here; it runs when the server rejects the token.
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

function getToken() {
  return localStorage.getItem('logfetch_token');
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    // Expired or invalid token on a protected call: let the app log the user out.
    if (auth && (res.status === 401 || res.status === 403) && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const message =
      (data && typeof data === 'object' && (data.message || data)) ||
      `Request failed with status ${res.status}`;
    const error = new Error(typeof message === 'string' ? message : JSON.stringify(message));
    error.status = res.status;
    throw error;
  }

  return data;
}

export const api = {
  register: (user) => request('/register', { method: 'POST', body: user, auth: false }),
  login: (user) => request('/login', { method: 'POST', body: user, auth: false }),
  analyseLog: (logRequest) => request('/api/log/analyse', { method: 'POST', body: logRequest }),
  getLastResult: () => request('/api/log/show'),
  getHistory: () => request('/api/log/history'),
};
