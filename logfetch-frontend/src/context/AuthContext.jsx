import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api, setUnauthorizedHandler } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(() => localStorage.getItem('logfetch_username'));
  const [email, setEmail] = useState(() => localStorage.getItem('logfetch_email'));
  const [token, setToken] = useState(() => localStorage.getItem('logfetch_token'));

  const login = useCallback(async (credentials) => {
    const data = await api.login(credentials);
    // The backend field name for the account's email has varied (see
    // Register.jsx) — accept whichever one the login response actually
    // sends back rather than assuming.
    const accountEmail = data.email ?? data.gmail ?? '';
    localStorage.setItem('logfetch_token', data.token);
    localStorage.setItem('logfetch_username', data.username);
    localStorage.setItem('logfetch_email', accountEmail);
    setToken(data.token);
    setUsername(data.username);
    setEmail(accountEmail);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    return api.register(payload);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('logfetch_token');
    localStorage.removeItem('logfetch_username');
    localStorage.removeItem('logfetch_email');
    setToken(null);
    setUsername(null);
    setEmail(null);
  }, []);

  // Any request anywhere in the app that comes back 401/403 (expired or
  // invalid token) triggers this — clearing auth state redirects to /login
  // via ProtectedRoute, instead of the app silently doing nothing.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const value = {
    username,
    email,
    token,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
