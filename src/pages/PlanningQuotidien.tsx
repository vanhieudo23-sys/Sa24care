import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  ChevronLeft, ChevronRight, Search, Clock, MapPin,
  User, Plus, Filter, TrendingUp
} from 'lucide-react';
import { format, parseISO, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import { useAuthContext } from '../context/AuthContext';
import type { CaregiverRef } from '../types';
import './PlanningQuotidien.css';

function matchUserToCaregiver(userName: string | undefined, userEmail: string | undefined, caregivers: CaregiverRef[]): string | null {
  if (caregivers.length === 0) return null;

  function tryMatch(search: string): string | null {
    const s = search.toLowerCase().trim();
    if (!s) return null;
    const parts = s.split(/\s+/).filter(p => p.length >= 2);

    // 1. Exact match
    for (const c of caregivers) {
      if (c.name.toLowerCase().trim() === s) return c.id;
    }
    // 2. Multi-part match
    if (parts.length >= 2) {
      for (const c of caregivers) {
        const cn = c.name.toLowerCase();
        if (parts.every(p => cn.includes(p))) return c.id;
      }
    }
    // 3. Partial match
    for (const c of caregivers) {
      if (parts.some(p => c.name.toLowerCase().includes(p))) return c.id;
    }
    // 4. Substring match for single-word inputs (e.g. "dovanhieu" matches "Van Hieu")
    if (parts.length === 1 && s.length >= 5) {
      const substrings = new Set<string>();
      for (let i = 0; i <= s.length - 3; i++) substrings.add(s.substring(i, i + 3));
      for (let i = 0; i <= s.length - 4; i++) substrings.add(s.substring(i, i + 4));
      let bestId: string | null = null;
      let bestScore = 0;
      for (const c of caregivers) {
        const cn = c.name.toLowerCase();
        let score = 0;
        for (const sub of substrings) { if (cn.includes(sub)) score++; }
        if (score > bestScore) { bestScore = score; bestId = c.id; }
      }
      if (bestId && bestScore >= 2) return bestId;
    }
    return null;
  }

  if (userEmail) {
    const localPart = userEmail.split('@')[0] || '';
    const emailName = localPart.replace(/[._-]/g, ' ').trim();
    if (emailName) {
      const m = tryMatch(emailName);
      if (m) return m;
    }
  }
  if (userName) return tryMatch(userName);
  return null;
}

type PlanningQuotidienProps = {
  noLayout?: boolean;
  externalDate?: Date;
  excludedEmployeeIds?: string[];
};

const PlanningQuotidien = ({ noLayout = false, externalDate, excludedEmployeeIds }: PlanningQuotidienProps) => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'ADMIN';
  const [currentDate, setCurrentDate] = useState(externalDate || new Date(2026, 0, 1));

  useEffect(() => {
    if (externalDate) setCurrentDate(externalDate);
  }, [externalDate]);

  const navigateDay = (amount: number) => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() + amount);
      return d;
    });
  };

  const [searchQuery, setSearchQuery] = useState('');

  const todayStr = format(currentDate, 'yyyy-MM-dd');

  const uniqueCaregivers = useMemo((): CaregiverRef[] => {
    const set = new Map<string, CaregiverRef>();
    YEAR_2026_PRESTATIONS.forEach(p => {
      if (p.employeeId && p.employeeName) {
        set.set(p.employeeId, { id: p.employeeId, name: p.employeeName });
      }
    });
    return Array.from(set.values());
  }, []);

  const matchedCaregiverId = useMemo(() => {
    if (isAdmin) return null;
    return matchUserToCaregiver(user?.name, user?.email, uniqueCaregivers);
  }, [user?.name, user?.email, uniqueCaregivers, isAdmin]);

  const matchedCaregiverName = useMemo(() => {
    if (!matchedCaregiverId) return null;
    return uniqueCaregivers.find(c => c.id === matchedCaregiverId)?.name || null;
  }, [matchedCaregiverId, uniqueCaregivers]);

  /* Filter prestations for selected day */
  const dayPrestations = useMemo(() => {
    return (YEAR_2026_PRESTATIONS as any[]).filter((p: any) => p.date === todayStr)
      .sort((a: any, b: any) => a.startTime?.localeCompare(b.startTime || ''));
  }, [todayStr]);

  /* Group by employee (excluding absent ones) */
  const employeeGroups = useMemo(() => {
    const excludeSet = new Set(excludedEmployeeIds || []);
    const map = new Map<string, { empId: string; empName: string; prefs: any[] }>();
    dayPrestations.forEach(p => {
      if (excludeSet.has(p.employeeId)) return;
      const key = p.employeeId || 'unassigned';
      if (!map.has(key)) map.set(key, { empId: key, empName: p.employeeName || 'Non assigné', prefs: [] });
      map.get(key)!.prefs.push(p);
    });
    return Array.from(map.values());
  }, [dayPrestations, excludedEmployeeIds]);

  const authFilteredGroups = useMemo(() => {
    if (!isAdmin && matchedCaregiverId) {
      return employeeGroups.filter(g => g.empId === matchedCaregiverId);
    }
    return employeeGroups;
  }, [employeeGroups, isAdmin, matchedCaregiverId]);

  const totalMinutes = authFilteredGroups.reduce((s, g) => s + g.prefs.reduce((a: number, p: any) => a + (p.durationMinutes || 0), 0), 0);
  const totalKm = authFilteredGroups.reduce((s, g) => s + g.prefs.reduce((a: number, p: any) => a + (p.kilometers || 0), 0), 0);
  const totalPrestations = authFilteredGroups.reduce((s, g) => s + g.prefs.length, 0);

  const filteredGroups = useMemo(() => {
    if (!searchQuery) return authFilteredGroups;
    return authFilteredGroups.filter(g => g.empName.toLowerCase().includes(searchQuery.toLowerCase()) || g.prefs.some(p => p.patientName?.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [authFilteredGroups, searchQuery]);

  const content = (
    <div className="pq-page">
      {/* Navigation */}
      <div className="pq-nav">
        <div className="pq-nav-left">
          <button className="pq-nav-btn" onClick={() => navigateDay(-1)}><ChevronLeft size={18} /></button>
          <div className="pq-date-picker">
            <select value={currentDate.getMonth()} onChange={e => setCurrentDate(new Date(2026, parseInt(e.target.value), Math.min(currentDate.getDate(), new Date(2026, parseInt(e.target.value) + 1, 0).getDate())))} className="pq-month-select">
              {['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'].map((m,i)=>(<option key={i} value={i}>{m}</option>))}
            </select>
            <select value={currentDate.getDate()} onChange={e => setCurrentDate(new Date(2026, currentDate.getMonth(), parseInt(e.target.value)))} className="pq-day-select">
              {Array.from({length: new Date(2026, currentDate.getMonth() + 1, 0).getDate()}, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <span className="pq-year">2026</span>
          </div>
          <button className="pq-nav-btn" onClick={() => navigateDay(1)}><ChevronRight size={18} /></button>
          <button className="pq-nav-btn pq-today" onClick={() => setCurrentDate(new Date())}>Aujourd'hui</button>
        </div>
        <div className="pq-nav-right">
          <div className="pq-search">
            <Search size={16} />
            <input type="text" placeholder="Rechercher soignant ou patient..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="pq-stats">
        <div className="pq-stat"><Clock size={16} /><span>{totalPrestations} prestations</span></div>
        <div className="pq-stat"><TrendingUp size={16} /><span>{totalMinutes} min ({Math.floor(totalMinutes/60)}h{totalMinutes%60})</span></div>
        <div className="pq-stat"><MapPin size={16} /><span>{totalKm} km</span></div>
        <div className="pq-stat"><User size={16} /><span>{authFilteredGroups.length} soignants</span></div>
      </div>

      {/* Day label */}
      <div className="pq-day-label">
        {format(currentDate, 'EEEE d MMMM yyyy', { locale: fr })}
        {!isAdmin && matchedCaregiverName && (
          <span className="pq-caregiver-tag"> — {matchedCaregiverName}</span>
        )}
      </div>

      {/* Employee groups */}
      <div className="pq-groups">
        {filteredGroups.length === 0 ? (
          <div className="pq-empty">
            <Clock size={48} strokeWidth={1} />
            <p>Aucune prestation pour ce jour</p>
          </div>
        ) : (
          filteredGroups.map(group => {
            const empMins = group.prefs.reduce((s: number, p: any) => s + (p.durationMinutes || 0), 0);
            const empKm = group.prefs.reduce((s: number, p: any) => s + (p.kilometers || 0), 0);
            const color = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899','#f97316'][Math.abs(group.empId.split('').reduce((a:number,c:string)=>a+c.charCodeAt(0),0)) % 8];
            return (
              <div key={group.empId} className="pq-group-card">
                <div className="pq-group-header" style={{ borderLeftColor: color }}>
                  <div className="pq-group-emp" style={{ background: color }}>
                    {group.empName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="pq-group-info">
                    <strong>{group.empName}</strong>
                    <span>{group.prefs.length} prest. · {empMins} min · {empKm} km</span>
                  </div>
                </div>
                <div className="pq-group-prestations">
                  {group.prefs.map((p: any, i: number) => (
                    <div key={i} className="pq-presta-item">
                      <div className="pq-presta-time">{p.startTime} – {p.endTime}</div>
                      <div className="pq-presta-patient">
                        <User size={14} />
                        <span>{p.patientName}</span>
                      </div>
                      <div className="pq-presta-details">
                        <span className="pq-presta-type" style={{ background: p.type === 'soins' ? '#dbeafe' : p.type === 'menage' ? '#fef3c7' : '#f1f5f9', color: p.type === 'soins' ? '#1e40af' : p.type === 'menage' ? '#92400e' : '#475569' }}>{p.type || 'soins'}</span>
                        <span>{p.durationMinutes} min</span>
                        {p.kilometers > 0 && <span>{p.kilometers} km</span>}
                        {p.notes && <span className="pq-presta-note">{p.notes}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return noLayout ? content : <Layout title="" showBack>{content}</Layout>;
};

export default PlanningQuotidien;
