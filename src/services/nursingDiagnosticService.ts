import api from './api';
import type { NursingDiagnostic, PatientNursingDiagnostic } from '../types';

export async function fetchCatalog(params?: { domain?: string; search?: string; domainName?: string }): Promise<NursingDiagnostic[]> {
  const { data } = await api.get('/nursing-diagnostics/catalog', { params });
  return data;
}

export async function fetchPatientDiagnostics(patientId: string, status?: string): Promise<PatientNursingDiagnostic[]> {
  const { data } = await api.get(`/nursing-diagnostics/patient/${patientId}`, { params: status ? { status } : {} });
  return data;
}

export async function assignDiagnostic(patientId: string, diagnosticId: string, notes?: string): Promise<PatientNursingDiagnostic> {
  const { data } = await api.post(`/nursing-diagnostics/patient/${patientId}`, { diagnosticId, notes });
  return data;
}

export async function updatePatientDiagnostic(patientId: string, diagnosticId: string, payload: { status?: string; notes?: string }): Promise<PatientNursingDiagnostic> {
  const { data } = await api.patch(`/nursing-diagnostics/patient/${patientId}/${diagnosticId}`, payload);
  return data;
}

export async function removePatientDiagnostic(patientId: string, diagnosticId: string): Promise<void> {
  await api.delete(`/nursing-diagnostics/patient/${patientId}/${diagnosticId}`);
}
