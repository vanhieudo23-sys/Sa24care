import { useState, useMemo, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import { PROD_PRESTATIONS } from '../data/prodPrestations';
import { useAuthContext } from '../context/AuthContext';
import {
  saveTracking as apiSaveTracking,
  saveObservation as apiSaveObservation,
  saveTransfer as apiSaveTransfer,
} from '../services/prestationTrackingService';
import type {
  PrestationWithTracking,
  TrackingData,
  VitalSignsData,
  RoundSummary,
  PrestationStatus,
  CaregiverRef,
} from '../types';

function timeToMinutes(t: string): number {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(m: number): string {
  const h = Math.floor(m / 60);
  const min = Math.floor(m % 60);
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

function getCurrentTimeStr(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function matchUserToCaregiver(userName: string | undefined, userEmail: string | undefined, caregivers: CaregiverRef[]): { id: string; name: string } | null {
  if (caregivers.length === 0) return null;

  function tryMatch(search: string): { id: string; name: string } | null {
    const s = search.toLowerCase().trim();
    if (!s) return null;
    
    const parts = s.split(/\s+/).filter(p => p.length >= 2);
    
    // 1. Exact match
    for (const c of caregivers) {
      if (c.name.toLowerCase().trim() === s) return { id: c.id, name: c.name };
    }
    
    // 2. Multi-part match (e.g. "van hieu" matches "Van Hieu")
    if (parts.length >= 2) {
      for (const c of caregivers) {
        const cn = c.name.toLowerCase();
        if (parts.every(p => cn.includes(p))) return { id: c.id, name: c.name };
      }
    }
    
    // 3. Partial match
    for (const c of caregivers) {
      const cn = c.name.toLowerCase();
      if (parts.some(p => cn.includes(p))) return { id: c.id, name: c.name };
    }
    
    // 4. Substring match for single-word inputs (e.g. "dovanhieu" -> "van","hieu","ieu" match "Van Hieu")
    if (parts.length === 1 && s.length >= 5) {
      const substrings = new Set<string>();
      for (let i = 0; i <= s.length - 3; i++) {
        substrings.add(s.substring(i, i + 3));
      }
      for (let i = 0; i <= s.length - 4; i++) {
        substrings.add(s.substring(i, i + 4));
      }
      let bestMatch: { id: string; name: string } | null = null;
      let bestScore = 0;
      for (const c of caregivers) {
        const cn = c.name.toLowerCase();
        let score = 0;
        for (const sub of substrings) {
          if (cn.includes(sub)) score++;
        }
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { id: c.id, name: c.name };
        }
      }
      if (bestMatch && bestScore >= 2) return bestMatch;
    }
    
    return null;
  }

  // Priority 1: Email — the login identity, most reliable
  if (userEmail) {
    const localPart = userEmail.split('@')[0] || '';
    const emailName = localPart.replace(/[._-]/g, ' ').trim();
    if (emailName) {
      const match = tryMatch(emailName);
      if (match) return match;
    }
  }

  // Priority 2: User's name from database (fallback)
  if (userName) {
    const match = tryMatch(userName);
    if (match) return match;
  }

  return null;
}

/* ── Static Data Indexing (Outside Hook for Performance) ── */
const STATIC_ALL_PRESTATIONS = [...YEAR_2026_PRESTATIONS, ...PROD_PRESTATIONS];

const STATIC_UNIQUE_DATES = Array.from(new Set(STATIC_ALL_PRESTATIONS.map(p => p.date))).sort();

const STATIC_UNIQUE_CAREGIVERS = Array.from(
  STATIC_ALL_PRESTATIONS.reduce((map, p) => {
    if (p.employeeId && p.employeeName) {
      map.set(p.employeeId, { id: p.employeeId, name: p.employeeName });
    }
    return map;
  }, new Map<string, CaregiverRef>()).values()
);

// Map key: "employeeId_date" -> Prestation[]
const PRESTATIONS_BY_CAREGIVER_DATE = new Map<string, any[]>();
STATIC_ALL_PRESTATIONS.forEach(p => {
  const key = `${p.employeeId}_${p.date}`;
  if (!PRESTATIONS_BY_CAREGIVER_DATE.has(key)) {
    PRESTATIONS_BY_CAREGIVER_DATE.set(key, []);
  }
  PRESTATIONS_BY_CAREGIVER_DATE.get(key)!.push(p);
});

export function usePrestationTracking() {
  const { user } = useAuthContext();

  const ALL_PRESTATIONS = STATIC_ALL_PRESTATIONS;
  const uniqueDates = STATIC_UNIQUE_DATES;
  const uniqueCaregivers = STATIC_UNIQUE_CAREGIVERS;

  /* Pre-compute dates on init to avoid parseISO('') crash on first render */
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const initialDate = uniqueDates.includes(todayStr) ? todayStr : (uniqueDates[uniqueDates.length - 1] || todayStr);

  const matchedCaregiver = useMemo(() => 
    matchUserToCaregiver(user?.name, user?.email, uniqueCaregivers),
  [user, uniqueCaregivers]);

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState(() => {
    const id = user?.caregiverId || matchedCaregiver?.id || '';
    console.log('[usePrestationTracking] Init selectedCaregiverId:', id, { userRole: user?.role, matched: matchedCaregiver?.name });
    return id;
  });

  useEffect(() => {
    console.log('[usePrestationTracking] Prestations state:', {
      totalRaw: rawPrestations.length,
      totalWithTracking: prestationsWithTracking.length,
      filtered: filteredPrestations.length,
      selectedDate,
      selectedCaregiverId
    });
  }, [selectedDate, selectedCaregiverId]);

  // Synchronize selectedCaregiverId when matching succeeds or when uniqueCaregivers load
  useEffect(() => {
    if (!selectedCaregiverId && uniqueCaregivers.length > 0) {
      const defaultId = user?.caregiverId || matchedCaregiver?.id || uniqueCaregivers[0]?.id || '';
      setSelectedCaregiverId(defaultId);
    }
  }, [uniqueCaregivers, matchedCaregiver, user, selectedCaregiverId]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PrestationStatus>('all');
  const [localPrestations, setLocalPrestations] = useState<Map<string, Partial<TrackingData>>>(new Map());
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  /* ── Voiture privée / fonction ── */
  type CarType = 'privee' | 'fonction';
  const [carType, setCarType] = useState<CarType>(() => {
    try {
      const saved = localStorage.getItem(`sa24care_cartype_${selectedCaregiverId}`);
      return (saved === 'fonction' ? 'fonction' : 'privee');
    } catch { return 'privee'; }
  });
  useEffect(() => {
    localStorage.setItem(`sa24care_cartype_${selectedCaregiverId}`, carType);
  }, [carType, selectedCaregiverId]);

  useEffect(() => {
    const saved = localStorage.getItem(`sa24care_tracking_${selectedCaregiverId}_${selectedDate}`);
    if (saved) {
      try {
        setLocalPrestations(new Map(Object.entries(JSON.parse(saved))));
      } catch { setLocalPrestations(new Map()); }
    } else {
      setLocalPrestations(new Map());
    }
  }, [selectedCaregiverId, selectedDate]);

  useEffect(() => {
    if (localPrestations.size > 0) {
      localStorage.setItem(
        `sa24care_tracking_${selectedCaregiverId}_${selectedDate}`,
        JSON.stringify(Object.fromEntries(localPrestations))
      );
    }
  }, [localPrestations, selectedCaregiverId, selectedDate]);

  const rawPrestations = useMemo(() => {
    if (!selectedCaregiverId) return [];
    const key = `${selectedCaregiverId}_${selectedDate}`;
    const list = PRESTATIONS_BY_CAREGIVER_DATE.get(key) || [];
    return [...list].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [selectedCaregiverId, selectedDate]);

  const prestationsWithTracking = useMemo((): PrestationWithTracking[] => {
    const result: PrestationWithTracking[] = [];
    for (let i = 0; i < rawPrestations.length; i++) {
      const p = rawPrestations[i];
      const prev = i > 0 ? rawPrestations[i - 1] : null;
      let travelTimeFromPrev = 0;
      let travelKmFromPrev = 0;
      if (prev) {
        travelTimeFromPrev = timeToMinutes(p.startTime) - timeToMinutes(prev.endTime);
        if (travelTimeFromPrev < 0) travelTimeFromPrev = 0;
        travelKmFromPrev = p.kilometers || 0;
      }
      const plannedDuration = Math.max(
        timeToMinutes(p.endTime) - timeToMinutes(p.startTime),
        p.durationMinutes
      );
      const local = localPrestations.get(p.id);

      result.push({
        id: p.id,
        patientName: p.patientName,
        patientId: p.patientId,
        type: p.type,
        code: p.code,
        plannedStartTime: p.startTime,
        plannedEndTime: p.endTime,
        plannedDuration,
        actualStartTime: local?.actualStartTime ?? null,
        actualEndTime: local?.actualEndTime ?? null,
        actualDuration: local?.actualDuration ?? null,
        travelTimeFromPrev,
        travelKmFromPrev,
        isFirstInRound: false,
        isLastInRound: false,
        workingTravelTime: travelTimeFromPrev,
        workingTravelKm: travelKmFromPrev,
        status: (local?.status ?? (p.status === 'validated' ? 'validated' : 'pending')) as PrestationStatus,
        notes: local?.notes ?? p.notes,
        vitalSigns: local?.vitalSigns ?? null,
        observation: local?.observation ?? '',
        photo: local?.photo ?? null,
        caregiverName: p.employeeName,
        caregiverId: p.employeeId,
        date: p.date,
      });
    }
    // Round logic
    for (let i = 0; i < result.length; i++) {
      if (i === 0) {
        result[i].isFirstInRound = true;
        result[i].workingTravelTime = 0;
        result[i].workingTravelKm = 0;
      } else {
        if (result[i].travelTimeFromPrev > 120) {
          result[i - 1].isLastInRound = true;
          result[i].isFirstInRound = true;
          result[i].workingTravelTime = 0;
          result[i].workingTravelKm = 0;
        }
      }
      if (i === result.length - 1) result[i].isLastInRound = true;
    }
    return result;
  }, [rawPrestations, localPrestations]);

  const filteredPrestations = useMemo(() => {
    return prestationsWithTracking.filter(p => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        p.patientName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        p.type.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [prestationsWithTracking, searchQuery, statusFilter]);

  const rounds = useMemo((): RoundSummary[] => {
    const res: RoundSummary[] = [];
    let current: PrestationWithTracking[] = [];
    filteredPrestations.forEach((p, idx) => {
      if (p.isFirstInRound && current.length > 0) {
        res.push(buildRoundSummary(current, res.length));
        current = [];
      }
      current.push(p);
      if (idx === filteredPrestations.length - 1) {
        res.push(buildRoundSummary(current, res.length));
      }
    });
    return res;
  }, [filteredPrestations]);

  function buildRoundSummary(prestations: PrestationWithTracking[], index: number): RoundSummary {
    return {
      label:
        prestations[0] && timeToMinutes(prestations[0].plannedStartTime) >= 720
          ? 'Tournée Après-midi'
          : 'Tournée Matin',
      prestations,
      totalPlannedMin: prestations.reduce((s, p) => s + p.plannedDuration, 0),
      totalActualMin: prestations.reduce((s, p) => s + (p.actualDuration ?? p.plannedDuration), 0),
      totalTravelMin: prestations.reduce((s, p) => s + p.travelTimeFromPrev, 0),
      totalWorkTravelMin: prestations.reduce((s, p) => s + p.workingTravelTime, 0),
      totalTravelKm: prestations.reduce((s, p) => s + p.travelKmFromPrev, 0),
      totalWorkTravelKm: prestations.reduce((s, p) => s + p.workingTravelKm, 0),
    };
  }

  const grandTotals = useMemo(() => {
    const km = filteredPrestations.reduce((s, p) => s + p.workingTravelKm, 0);
    return {
      count: filteredPrestations.length,
      validated: filteredPrestations.filter(p => p.status === 'validated').length,
      plannedHours: filteredPrestations.reduce((s, p) => s + p.plannedDuration, 0) / 60,
      actualHours: filteredPrestations.reduce((s, p) => s + (p.actualDuration ?? p.plannedDuration), 0) / 60,
      km,
      fraisKm: carType === 'privee' ? km * 0.70 : 0,
    };
  }, [filteredPrestations, carType]);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), type === 'error' ? 5000 : 3000);
  }, []);

  const updateLocal = useCallback((pId: string, data: Partial<TrackingData>) => {
    setLocalPrestations(prev => {
      const next = new Map(prev);
      next.set(pId, { ...prev.get(pId), ...data });
      return next;
    });
  }, []);

  const handleValidate = useCallback((p: PrestationWithTracking) => {
    const nextStatus: PrestationStatus = p.status === 'validated' ? 'pending' : 'validated';
    updateLocal(p.id, { status: nextStatus });
    setIsSaving(true);
    apiSaveTracking({
      prestationId: p.id,
      patientId: p.patientId,
      status: nextStatus,
      actualStartTime: p.actualStartTime,
      actualEndTime: p.actualEndTime,
      actualDuration: p.actualDuration,
    })
      .then(() => showToast('Prestation validée'))
      .catch(() => showToast('Erreur de sauvegarde — conservé localement', 'error'))
      .finally(() => setIsSaving(false));
  }, [updateLocal, showToast]);

  const handleToggleTimer = useCallback((p: PrestationWithTracking) => {
    const timeStr = getCurrentTimeStr();
    if (p.status === 'in_progress') {
      const actualEndTime = timeStr;
      const actualDuration = timeToMinutes(timeStr) - timeToMinutes(p.actualStartTime || p.plannedStartTime);
      const update: Partial<TrackingData> = { status: 'pending', actualEndTime, actualDuration };
      updateLocal(p.id, update);
      setIsSaving(true);
      apiSaveTracking({ prestationId: p.id, patientId: p.patientId, ...update })
        .catch(() => showToast('Erreur réseau — conservé localement', 'error'))
        .finally(() => setIsSaving(false));
    } else {
      const update: Partial<TrackingData> = {
        status: 'in_progress',
        actualStartTime: p.actualStartTime || timeStr,
      };
      updateLocal(p.id, update);
      setIsSaving(true);
      apiSaveTracking({ prestationId: p.id, patientId: p.patientId, ...update })
        .catch(() => showToast('Erreur réseau — conservé localement', 'error'))
        .finally(() => setIsSaving(false));
    }
  }, [updateLocal, showToast]);

  const saveTimeEdit = useCallback((pId: string, startTime: string, endTime: string) => {
    const duration = Math.max(0, timeToMinutes(endTime) - timeToMinutes(startTime));
    const update: Partial<TrackingData> = { actualStartTime: startTime, actualEndTime: endTime, actualDuration: duration };
    updateLocal(pId, update);
    const p = prestationsWithTracking.find(x => x.id === pId);
    setIsSaving(true);
    apiSaveTracking({ prestationId: pId, patientId: p?.patientId, ...update })
      .then(() => showToast('Horaire mis à jour au backend'))
      .catch(() => showToast('Erreur réseau — conservé localement', 'error'))
      .finally(() => setIsSaving(false));
  }, [updateLocal, showToast, prestationsWithTracking]);

  const saveObservation = useCallback((
    pId: string,
    vitals: VitalSignsData,
    obsText: string,
    photo: string | null,
    patientId: string
  ) => {
    const hasVitals = Object.values(vitals).some(v => v !== '');
    const update: Partial<TrackingData> = {
      vitalSigns: hasVitals ? { ...vitals } : null,
      observation: obsText,
      photo,
      status: 'validated',
    };
    updateLocal(pId, update);
    setIsSaving(true);
    apiSaveObservation({
      prestationId: pId,
      patientId,
      vitalSigns: hasVitals ? vitals : undefined,
      observation: obsText || undefined,
      photo: photo || undefined,
    })
      .then(() => showToast('Transmission enregistrée au backend'))
      .catch(() => showToast('Erreur réseau — conservé localement', 'error'))
      .finally(() => setIsSaving(false));
  }, [updateLocal, showToast]);

  const saveTransfer = useCallback((pId: string, targetId: string, targetName: string, notes: string, patientId: string) => {
    const newNotes = `${notes || ''}\n[Transféré à ${targetName}]`.trim();
    const update: Partial<TrackingData> = {
      status: 'transferred',
      notes: newNotes,
      caregiverId: targetId,
      caregiverName: targetName,
    };
    updateLocal(pId, update);
    setIsSaving(true);
    apiSaveTransfer({ prestationId: pId, patientId, targetCaregiverId: targetId, targetCaregiverName: targetName, notes: newNotes })
      .then(() => showToast('Prestation transférée au backend'))
      .catch(() => showToast('Erreur réseau — conservé localement', 'error'))
      .finally(() => setIsSaving(false));
  }, [updateLocal, showToast]);

  const matchedCaregiverName = matchedCaregiver?.name || uniqueCaregivers.find(c => c.id === selectedCaregiverId)?.name || user?.name || '';

  const value = useMemo(() => ({
    selectedDate, setSelectedDate,
    selectedCaregiverId, setSelectedCaregiverId,
    uniqueCaregivers, uniqueDates,
    matchedCaregiverName,
    carType, setCarType,
    searchQuery, setSearchQuery,
    statusFilter, setStatusFilter,
    prestationsWithTracking,
    filteredPrestations,
    rounds,
    grandTotals,
    isSaving,
    toast, setToast, showToast,
    handleValidate,
    handleToggleTimer,
    saveTimeEdit,
    saveObservation,
    saveTransfer,
    minutesToTime,
    timeToMinutes,
  }), [
    selectedDate,
    selectedCaregiverId,
    uniqueCaregivers,
    uniqueDates,
    matchedCaregiverName,
    carType,
    searchQuery,
    statusFilter,
    prestationsWithTracking,
    filteredPrestations,
    rounds,
    grandTotals,
    isSaving,
    toast,
    showToast,
    handleValidate,
    handleToggleTimer,
    saveTimeEdit,
    saveObservation,
    saveTransfer
  ]);

  return value;
}
