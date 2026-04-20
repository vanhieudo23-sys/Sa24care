import api from './api';

export const getPatients = async () => {
  const response = await api.get('/patients');
  return response.data;
};

export const getPatientById = async (id: string) => {
  const response = await api.get(`/patients/${id}`);
  return response.data;
};

export const createPatient = async (patientData: any) => {
  const response = await api.post('/patients', patientData);
  return response.data;
};

export const addObservation = async (patientId: string, content: string) => {
  const response = await api.post(`/patients/${patientId}/observations`, { content });
  return response.data;
};

export const updatePatientStatus = async (patientId: string, status: string) => {
  const response = await api.patch(`/patients/${patientId}/status`, { status });
  return response.data;
};

export const deletePatient = async (patientId: string) => {
  const response = await api.delete(`/patients/${patientId}`);
  return response.data;
};
