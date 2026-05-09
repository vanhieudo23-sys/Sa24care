import api from './api';

interface SaveTrackingPayload {
  prestationId: string;
  patientId?: string;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  actualDuration?: number | null;
  status?: string;
  notes?: string;
  vitalSigns?: {
    temperature?: string;
    bloodPressure?: string;
    heartRate?: string;
    oxygenSaturation?: string;
    weight?: string;
  };
  observation?: string;
  photo?: string;
}

interface SaveTransferPayload {
  prestationId: string;
  patientId?: string;
  targetCaregiverId: string;
  targetCaregiverName: string;
  notes?: string;
}

export const saveTracking = async (payload: SaveTrackingPayload) => {
  const response = await api.post('/planning/save-tracking', payload);
  return response.data;
};

export const saveObservation = async (payload: SaveTrackingPayload) => {
  const response = await api.post('/planning/save-observation', payload);
  return response.data;
};

export const saveTransfer = async (payload: SaveTransferPayload) => {
  const response = await api.post('/planning/save-transfer', payload);
  return response.data;
};

export const getStaffTracking = async (staffId: string, date: string) => {
  const response = await api.get(`/planning/tracking/${staffId}`, { params: { date } });
  return response.data;
};

export const saveKM = async (payload: {
  employeeId: string;
  employeeName: string;
  date: string;
  distanceKm: number;
  comment?: string;
  patientId?: string;
  patientName?: string;
}) => {
  const response = await api.post('/planning/save-km', payload);
  return response.data;
};

export const saveParking = async (payload: {
  employeeId: string;
  employeeName: string;
  date: string;
  amount: number;
  photo?: string;
  comment?: string;
}) => {
  const response = await api.post('/planning/save-parking', payload);
  return response.data;
};

export const saveAdvance = async (payload: {
  employeeId: string;
  patientId: string;
  patientName: string;
  date: string;
  categorie: string;
  montant: number;
  ticketPhotoUrl?: string;
  commentaires?: string;
}) => {
  const response = await api.post('/planning/save-advance', payload);
  return response.data;
};

export const getAdvances = async (employeeId: string, startDate: string, endDate: string) => {
  const response = await api.get('/planning/advances', { params: { employeeId, startDate, endDate } });
  return response.data;
};

export const submitSupplyOrder = async (payload: {
  patientId: string;
  patientName: string;
  employeeId: string;
  employeeName: string;
  items: { productName: string; productType: string; quantity: number; unit: string; comments?: string }[];
  notes?: string;
}) => {
  const response = await api.post('/planning/supply-order', payload);
  return response.data;
};
