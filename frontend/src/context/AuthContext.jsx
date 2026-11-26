import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMe } from '../services/shopService';

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('shop_user') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('shop_token') || '');
  const [user, setUser] = useState(readUser);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('shop_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('shop_token');
    localStorage.removeItem('shop_user');
    setToken('');
    setUser(null);
  }, []);

  const login = (newToken, newUser) => {
    localStorage.setItem('shop_token', newToken);
    localStorage.setItem('shop_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  useEffect(() => {
    window.addEventListener('auth-expired', logout);
    return () => window.removeEventListener('auth-expired', logout);
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    getMe(token)
      .then((response) => setUser(response.user))
      .catch(() => logout())
      .finally(() => setChecking(false));
  }, [logout, token]);

  return (
    <AuthContext.Provider value={{ token, user, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
