import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../config/api.config.js';
import { authService } from '../services/auth.service.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const persistToken = (token) => {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  };

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const res = await authService.me();
        if (active) setUser(res.data.user);
      } catch {
        persistToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setIsInitializing(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const signup = useCallback(async (payload) => {
    const res = await authService.signup(payload);
    persistToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const login = useCallback(async (payload) => {
    const res = await authService.login(payload);
    persistToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(() => {
    persistToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isInitializing,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
