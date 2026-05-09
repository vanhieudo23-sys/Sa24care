import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, AuthState } from '../types';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function getStoredToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as User;
    // Sécurité: supprimer les sessions résiduelles de 'Jean Paul Kapet' (identité de mock)
    const isMockIdentity = 
      /jean[- ]paul/i.test(user.name || '') || 
      /jean[- ]paul/i.test(user.email || '') ||
      /kapet/i.test(user.name || '') ||
      /kapet/i.test(user.email || '');

    if (isMockIdentity) {
      console.warn('Mock identity detected, clearing session...');
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return user;
  } catch { return null; }
}

export interface AuthContextValue extends AuthState {
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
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
    // Sécurité: Bloquer les identités de mock au moment du login
    const isMock = 
      /jean[- ]paul/i.test(user.name || '') || 
      /jean[- ]paul/i.test(user.email || '') ||
      /kapet/i.test(user.name || '') ||
      /kapet/i.test(user.email || '');

    if (isMock) {
      console.warn('Blocked login attempt with mock identity');
      return;
    }

    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch { /* storage unavailable */ }
    setState({ user, token, isAuthenticated: true, isLoading: false });
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch { /* storage unavailable */ }
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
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

  return (
    <AuthContext.Provider value={{ ...state, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
