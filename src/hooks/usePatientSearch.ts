import { useState, useEffect, useMemo, useCallback } from 'react';
import { getPatients } from '../services/patientService';
import { PATIENTS as MOCK_PATIENTS } from '../data/patients';
import { format } from 'date-fns';

/**
 * Robust hook for patient search across all modules.
 * Handles API fetching, fallback to local data, and advanced filtering.
 */
export function usePatientSearch() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshPatients = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch with high limit to ensure we get "all" patients for administrative modules
      const response = await getPatients({ limit: 1000 });
      const rawPatients = response.patients || (Array.isArray(response) ? response : []);
      
      const mapped = rawPatients.map((p: any) => ({
        ...p,
        // Ensure consistent name field
        name: p.name || `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Patient Sans Nom',
        // Robust DOB formatting
        dob: p.dob ? format(new Date(p.dob), 'dd.MM.yyyy') : (p.dob || '-'),
        // Add a searchable string for all relevant fields
        searchIndex: `${p.name || ''} ${p.firstName || ''} ${p.lastName || ''} ${p.avs || ''} ${p.city || ''} ${p.address || ''} ${p.phone || ''} ${p.id || ''}`.toLowerCase()
      }));
      setPatients(mapped);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch patients, falling back to mock data:', err);
      // Fallback with similar mapping
      const mappedMocks = MOCK_PATIENTS.map((p: any) => ({
        ...p,
        dob: p.dob ? format(new Date(p.dob), 'dd.MM.yyyy') : (p.dob || '-'),
        searchIndex: `${p.name || ''} ${p.avs || ''} ${p.city || ''} ${p.address || ''} ${p.phone || ''} ${p.id || ''}`.toLowerCase()
      }));
      setPatients(mappedMocks);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPatients();
  }, [refreshPatients]);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return patients;

    // Split search query into terms for "AND" multi-keyword search (e.g. "Hans Aegerten")
    const terms = q.split(/\s+/);
    
    return patients.filter(p => {
      // Robust check: all terms must match at least one part of the patient data
      return terms.every(term => p.searchIndex.includes(term));
    });
  }, [patients, searchQuery]);

  return {
    patients,
    filteredPatients,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    refreshPatients
  };
}
