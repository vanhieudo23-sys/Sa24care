export type UserRole = 'ADMIN' | 'STAFF' | 'PARTNER' | 'EMPLOYEE' | 'NURSE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  caregiverId?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dob: string | null;
  gender: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  insuranceName: string | null;
  insuranceNumber: string | null;
  insuranceCardNumber: string | null;
  insuranceType: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCHARGED';
  avsNumber: string | null;
  allergies: string | null;
  buildingAccess: string | null;
  diagnostics: string | null;
  geographicZone: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: string;
  contractType: string | null;
  rate: number | null;
  baseSalary: number | null;
  entryDate: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNum: string;
  date: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  type: string;
  patientId: string;
  patient?: { firstName: string; lastName: string } | null;
}

export interface AbsenceRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  absenceType: string;
  reason: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  daysCount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  error: string;
  message?: string;
  details?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  message?: string;
  requires2FA?: boolean;
  phone?: string;
  tempToken?: string;
}

export interface NursingDiagnostic {
  id: string;
  code: string;
  title: string;
  domain: string;
  domainName: string;
  description: string | null;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface PatientNursingDiagnostic {
  id: string;
  patientId: string;
  diagnosticId: string;
  status: 'ACTIVE' | 'RESOLVED' | 'INACTIVE';
  diagnosedAt: string;
  resolvedAt: string | null;
  notes: string | null;
  diagnostic?: NursingDiagnostic;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

/** Prestation statuses for tracking */
export type PrestationStatus = 'pending' | 'in_progress' | 'validated' | 'transferred';

/** Vital signs data */
export interface VitalSignsData {
  temperature: string;
  bloodPressure: string;
  heartRate: string;
  oxygenSaturation: string;
  weight: string;
}

/** A single prestation with full tracking overlay */
export interface PrestationWithTracking {
  id: string;
  patientName: string;
  patientId: string;
  type: string;
  code: string;
  plannedStartTime: string;
  plannedEndTime: string;
  plannedDuration: number;
  actualStartTime: string | null;
  actualEndTime: string | null;
  actualDuration: number | null;
  travelTimeFromPrev: number;
  travelKmFromPrev: number;
  isFirstInRound: boolean;
  isLastInRound: boolean;
  workingTravelTime: number;
  workingTravelKm: number;
  status: PrestationStatus;
  notes: string;
  vitalSigns: VitalSignsData | null;
  observation: string;
  photo: string | null;
  caregiverName: string;
  caregiverId: string;
  date: string;
}

/** Group of prestations in a round */
export interface RoundSummary {
  label: string;
  prestations: PrestationWithTracking[];
  totalPlannedMin: number;
  totalActualMin: number;
  totalTravelMin: number;
  totalWorkTravelMin: number;
  totalTravelKm: number;
  totalWorkTravelKm: number;
}

/** Caregiver reference */
export interface CaregiverRef {
  id: string;
  name: string;
}

/** Tracking data stored per prestation */
export interface TrackingData {
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  actualDuration?: number | null;
  status?: PrestationStatus;
  notes?: string;
  vitalSigns?: VitalSignsData | null;
  observation?: string;
  photo?: string | null;
  caregiverId?: string;
  caregiverName?: string;
}

/** Notification type */
export interface StaffNotification {
  id: string;
  type: 'delay' | 'vital_alert' | 'transfer_incoming' | 'tour_reminder' | 'info';
  title: string;
  message: string;
  patientId?: string;
  patientName?: string;
  prestationId?: string;
  severity: 'info' | 'warning' | 'danger';
  createdAt: string;
  read: boolean;
}

/** Supply order form data */
export interface SupplyOrderForm {
  patientId: string;
  patientName: string;
  items: { productName: string; productType: string; quantity: number; unit: string; comments?: string }[];
  deliveryDate: string;
  notes: string;
}

/** KM recording form data */
export interface KMRecordData {
  date: string;
  distanceKm: number;
  comment: string;
  patientId?: string;
  patientName?: string;
}

/** Parking ticket data */
export interface ParkingTicketData {
  date: string;
  amount: number;
  photo: string | null;
  comment: string;
}

/** Patient advance data */
export interface PatientAdvanceData {
  patientId: string;
  patientName: string;
  montant: number;
  categorie: string;
  photo: string | null;
  commentaires: string;
  date: string;
}

/** Theme preference */
export type ThemeMode = 'light' | 'dark' | 'ocean' | 'forest' | 'mystical' | 'fire' | 'stormy';
