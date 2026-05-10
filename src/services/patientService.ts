import api from './api';

export async function getPatients(params?: any) {
  const { data } = await api.get('/patients', { params });
  return data;
}

export async function getPatientById(id: string) {
  const { data } = await api.get(`/patients/${id}`);
  return data;
}

export async function createPatient(patient: any) {
  const { data } = await api.post('/patients', patient);
  return data;
}

export async function updatePatient(id: string, updates: any) {
  const { data } = await api.put(`/patients/${id}`, updates);
  return data;
}

export async function deletePatient(id: string) {
  const { data } = await api.delete(`/patients/${id}`);
  return data;
}

export async function getPatientObservations(id: string) {
  const { data } = await api.get(`/patients/${id}/observations`);
  return data;
}

export async function createObservation(patientId: string, obs: any) {
  const { data } = await api.post(`/patients/${patientId}/observations`, obs);
  return data;
}

export async function getPatientVitals(id: string) {
  const { data } = await api.get(`/patients/${id}/vitals`);
  return data;
}

export async function createVitals(patientId: string, vitals: any) {
  const { data } = await api.post(`/patients/${patientId}/vitals`, vitals);
  return data;
}

export async function getPatientMedications(id: string) {
  const { data } = await api.get(`/patients/${id}/medications`);
  return data;
}

export async function createMedication(patientId: string, med: any) {
  const { data } = await api.post(`/patients/${patientId}/medications`, med);
  return data;
}

export async function updateMedication(patientId: string, medId: string, updates: any) {
  const { data } = await api.put(`/patients/${patientId}/medications/${medId}`, updates);
  return data;
}

export async function deleteMedication(patientId: string, medId: string) {
  const { data } = await api.delete(`/patients/${patientId}/medications/${medId}`);
  return data;
}
