/**
 * Centralized configuration for sa24care application
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Re-export auth helpers from authService for backward compatibility
export { getCurrentUser, getCurrentToken, isAuthenticated, isAdmin } from './services/authService';

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 50,
  MAX_LIMIT: 100
};

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',

  // Patients
  PATIENTS: '/patients',
  PATIENT_DETAIL: (id: string) => `/patients/${id}`,

  // Staff
  STAFF: '/staff',
  STAFF_DETAIL: (id: string) => `/staff/${id}`,

  // Billing
  INVOICES: '/billing/invoices',
  INVOICE_DETAIL: (id: string) => `/billing/invoices/${id}`,

  // Planning
  PLANNING: '/planning',
  PLANNING_DETAIL: (id: string) => `/planning/${id}`,

  // Accounting
  ACCOUNTING: '/accounting',
};

/**
 * Safe JSON parsing utility
 */
export const safeParseJSON = <T>(jsonString: string | null, fallback: T): T => {
  if (!jsonString) return fallback;
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return fallback;
  }
};
