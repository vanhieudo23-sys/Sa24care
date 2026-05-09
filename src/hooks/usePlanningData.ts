import { useState, useMemo, useCallback } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval, parseISO } from 'date-fns';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';

/* ─── Types ─────────────────────────── */

export type AbsenceEntry = {
  id: string;
  employeeId: string;
  type: 'M' | 'A' | 'V' | 'C';
  startDate: string;
  endDate: string;
  certificateName?: string;
  notes?: string;
};

export type PrestationEntry = {
  id: string;
  employeeId: string;
  employeeName: string;
  patientId: string;
  patientName: string;
  type: string;
  code: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: string;
  kilometers: number;
  notes: string;
};

export type EmployeeRef = { id: string; name: string };

export const STATUS_LEGEND = [
  { code: 'T', label: 'Travail', color: '#10b981' },
  { code: 'C', label: 'Congé', color: '#f59e0b' },
  { code: 'V', label: 'Vacances', color: '#3b82f6' },
  { code: 'M', label: 'Maladie', color: '#ef4444' },
  { code: 'A', label: 'Accident', color: '#7c3aed' },
  { code: 'Ma', label: 'Maternité', color: '#ec4899' },
  { code: 'Mi', label: 'Militaire', color: '#6366f1' },
  { code: 'Ec', label: 'École', color: '#eab308' },
  { code: 'D', label: 'Déménagement', color: '#8b5cf6' },
  { code: 'I', label: 'Indisponible', color: '#64748b' },
];

const STATUS_MATCH: [string[], string][] = [
  [['C', 'CONGE'], 'C'],
  [['M', 'MALADIE'], 'M'],
  [['V', 'VACANCES'], 'V'],
  [['A', 'ACCIDENT'], 'A'],
  [['MA', 'MATERNITE'], 'Ma'],
  [['MI', 'MILITAIRE'], 'Mi'],
  [['EC', 'ECOLE'], 'Ec'],
  [['D', 'DEMENAGEMENT'], 'D'],
  [['I', 'INDISPONIBLE'], 'I'],
];

/* ─── Hook ──────────────────────────── */

export function usePlanningData() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));
  const [activeStatus, setActiveStatus] = useState<string | null>('T');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [absences, setAbsences] = useState<AbsenceEntry[]>([]);

  /* ── Derived data (memoized once) ─── */

  const days = useMemo(() => eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  }), [currentDate]);

  const employees = useMemo((): EmployeeRef[] => {
    const empMap = new Map<string, EmployeeRef>();
    (YEAR_2026_PRESTATIONS as PrestationEntry[]).forEach(p => {
      if (p.employeeId && !empMap.has(p.employeeId)) {
        empMap.set(p.employeeId, { id: p.employeeId, name: p.employeeName });
      }
    });
    return Array.from(empMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const workDayMap = useMemo(() => {
    const map = new Map<string, Map<string, string>>();
    (YEAR_2026_PRESTATIONS as PrestationEntry[]).forEach(p => {
      if (!p.employeeId || !p.date) return;
      if (!map.has(p.employeeId)) map.set(p.employeeId, new Map());

      let status = 'T';
      const code = (p.code || '').toUpperCase();
      for (const [keys, s] of STATUS_MATCH) {
        if (keys.includes(code)) { status = s; break; }
      }
      if (status === 'T') {
        const notes = (p.notes || '').toUpperCase();
        if (notes.includes('CONGE') || notes.includes('CONGÉ') || notes.includes('OFF')) status = 'C';
        else if (notes.includes('MALADIE') || notes.includes('MALADE')) status = 'M';
        else if (notes.includes('VACANCES') || notes.includes('VACANCE')) status = 'V';
        else if (notes.includes('ACCIDENT')) status = 'A';
        else if (notes.includes('ECOLE') || notes.includes('ÉCOLE')) status = 'Ec';
        else if (notes.includes('ANNULÉ') || notes.includes('ANNULEE')) status = 'C';
      }
      map.get(p.employeeId)!.set(p.date, status);
    });
    return map;
  }, []);

  /* ── Status lookup ─────────────────── */

  const getStatus = useCallback((empId: string, dateStr: string): string => {
    const key = `${empId}::${dateStr}`;
    if (overrides[key]) return overrides[key];

    const dayAbsence = absences.find(a => {
      if (a.employeeId !== empId) return false;
      return isWithinInterval(parseISO(dateStr), {
        start: parseISO(a.startDate),
        end: parseISO(a.endDate),
      });
    });
    if (dayAbsence) return dayAbsence.type;

    return workDayMap.get(empId)?.get(dateStr) || '';
  }, [overrides, absences, workDayMap]);

  /* ── Cell override ─────────────────── */

  const handleCellClick = useCallback((empId: string, dateStr: string) => {
    const key = `${empId}::${dateStr}`;
    setOverrides(prev => {
      if (activeStatus === null) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: activeStatus };
    });
  }, [activeStatus]);

  /* ── Group employees (active / inactive) ── */

  const employeeGroups = useMemo(() => {
    const active: EmployeeRef[] = [];
    const inactive: EmployeeRef[] = [];

    employees.forEach(emp => {
      const hasActivity = days.some(d => {
        const ds = format(d, 'yyyy-MM-dd');
        return getStatus(emp.id, ds) !== '';
      });
      if (hasActivity) active.push(emp);
      else inactive.push(emp);
    });

    return { active, inactive };
  }, [employees, days, getStatus]);

  /* ── Day prestations (for daily/rounds) ── */

  const getDayPrestations = useCallback((dateStr: string, employeeId?: string): PrestationEntry[] => {
    return (YEAR_2026_PRESTATIONS as PrestationEntry[])
      .filter(p => {
        if (p.date !== dateStr) return false;
        if (employeeId && p.employeeId !== employeeId) return false;
        // Skip if employee is absent on this day
        const status = getStatus(p.employeeId, dateStr);
        if (['C', 'V', 'M', 'A', 'Ma', 'Mi', 'Ec', 'D', 'I'].includes(status)) return false;
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [getStatus]);

  /* ── Employee's prestations for day ── */

  const getEmployeePrestations = useCallback((employeeId: string, dateStr: string): PrestationEntry[] => {
    return getDayPrestations(dateStr, employeeId);
  }, [getDayPrestations]);

  /* ── All employees working on a day ── */

  const getWorkingEmployees = useCallback((dateStr: string): EmployeeRef[] => {
    return employees.filter(emp => {
      const status = getStatus(emp.id, dateStr);
      return status === 'T' || status === '';
    });
  }, [employees, getStatus]);

  /* ── Total count per employee/month ── */

  const calculateTotalT = useCallback((empId: string): number => {
    return days.reduce((acc, d) => {
      return acc + (getStatus(empId, format(d, 'yyyy-MM-dd')) === 'T' ? 1 : 0);
    }, 0);
  }, [days, getStatus]);

  /* ── Absence management ────────────── */

  const addAbsence = useCallback((entry: Omit<AbsenceEntry, 'id'>) => {
    setAbsences(prev => [...prev, { ...entry, id: Date.now().toString() }]);
  }, []);

  const removeAbsence = useCallback((id: string) => {
    setAbsences(prev => prev.filter(a => a.id !== id));
  }, []);

  /* ── Month navigation ──────────────── */

  const goToMonth = useCallback((monthIdx: number) => {
    setCurrentDate(prev => new Date(prev.getFullYear(), monthIdx, 1));
  }, []);

  return {
    // State
    currentDate, setCurrentDate,
    activeStatus, setActiveStatus,
    overrides, setOverrides,
    absences,

    // Derived
    days,
    employees,
    workDayMap,
    employeeGroups,
    STATUS_LEGEND,

    // Methods
    getStatus,
    handleCellClick,
    getDayPrestations,
    getEmployeePrestations,
    getWorkingEmployees,
    calculateTotalT,
    addAbsence,
    removeAbsence,
    goToMonth,
  };
}
