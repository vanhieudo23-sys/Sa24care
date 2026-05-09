import { useState, useCallback, useEffect } from 'react';
import type { User, AuthState } from '../types';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function getStoredToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) as User : null;
  } catch { return null; }
}

function storeAuth(token: string, user: User): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* storage unavailable */ }
}

function clearAuth(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch { /* storage unavailable */ }
}

export function useAuth(): AuthState & {
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  refreshUser: () => User | null;
} {
  const [state, setState] = useState<AuthState>(() => {
    const token = getStoredToken();
    const user = getStoredUser();
    return {
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading: false,
    };
  });

  const setAuth = useCallback((token: string, user: User) => {
    storeAuth(token, user);
    setState({ user, token, isAuthenticated: true, isLoading: false });
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
  }, []);

  const refreshUser = useCallback(() => {
    const user = getStoredUser();
    if (user) {
      setState(prev => ({ ...prev, user, isAuthenticated: true }));
    }
    return user;
  }, []);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === TOKEN_KEY || e.key === USER_KEY) {
        const token = getStoredToken();
        const user = getStoredUser();
        if (!token || !user) {
          setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
        } else {
          setState({ user, token, isAuthenticated: true, isLoading: false });
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return { ...state, setAuth, logout, refreshUser };
}
