import type { User } from '../types';

export const login = async (email: string, password: string) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Identifiants invalides');
  if (data.token) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  return data;
};

export const verifySMS = async (tempToken: string, code: string) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const response = await fetch(`${API_URL}/auth/verify-sms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tempToken, code }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Code invalide');
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = (): User | null => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const getCurrentToken = (): string | null => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return !!getCurrentToken() && !!getCurrentUser();
};

export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'ADMIN';
};
