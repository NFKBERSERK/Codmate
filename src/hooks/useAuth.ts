import { useState, useCallback, useEffect } from 'react';
import type { User, AuthState } from '@/types';

const STORAGE_KEY = 'codmate_auth';

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return { isAuthenticated: false, user: null };
        }
      }
    }
    return { isAuthenticated: false, user: null };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }, [auth]);

  const login = useCallback((email: string, _password: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user: User = {
          id: 'user_' + Date.now(),
          email,
          name: email.split('@')[0],
        };
        setAuth({ isAuthenticated: true, user });
        resolve(true);
      }, 500);
    });
  }, []);

  const logout = useCallback(() => {
    setAuth({ isAuthenticated: false, user: null });
  }, []);

  const signup = useCallback((email: string, _password: string, name: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user: User = {
          id: 'user_' + Date.now(),
          email,
          name,
        };
        setAuth({ isAuthenticated: true, user });
        resolve(true);
      }, 500);
    });
  }, []);

  return {
    ...auth,
    login,
    logout,
    signup,
  };
}
