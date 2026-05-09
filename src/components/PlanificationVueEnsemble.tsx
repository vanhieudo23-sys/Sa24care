import { useState, useMemo } from 'react';
import { MapPin, Clock, UserRound, Car } from 'lucide-react';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import './PlanificationVueEnsemble.css';

interface Props {
  date?: string;
}

export default function PlanificationVueEnsemble({ date }: Props) {
  const today = date || format(new Date(), 'yyyy-MM-dd');

  const caregivers = useMemo(() => {
    const map = new Map<string, { name: string; prestationCount: number; totalMin: number; totalKm: number; firstStart: string; lastEnd: string }>();
    YEAR_2026_PRESTATIONS
      .filter(p => p.date === today)
      .forEach(p => {
        if (!map.has(p.employeeId)) {
          map.set(p.employeeId, { name: p.employeeName, prestationCount: 0, totalMin: 0, totalKm: 0, firstStart: p.startTime, lastEnd: p.endTime });
        }
        const entry = map.get(p.employeeId)!;
        entry.prestationCount++;
        entry.totalKm += p.kilometers || 0;
        const startMin = parseInt(p.startTime.split(':')[0]) * 60 + parseInt(p.startTime.split(':')[1]);
        const endMin = parseInt(p.endTime.split(':')[0]) * 60 + parseInt(p.endTime.split(':')[1]);
        entry.totalMin += Math.max(endMin - startMin, p.durationMinutes);
        if (p.startTime < entry.firstStart) entry.firstStart = p.startTime;
        if (p.endTime > entry.lastEnd) entry.lastEnd = p.endTime;
      });
    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [today]);

  const totalPrestations = caregivers.reduce((s, c) => s + c.prestationCount, 0);

  if (caregivers.length === 0) {
    return (
      <div className="pvo-container">
        <div className="pvo-empty"><MapPin size={48} /><p>Aucune tournée prévue pour le {format(parseISO(today), 'dd MMMM yyyy', { locale: fr })}</p></div>
      </div>
    );
  }

  return (
    <div className="pvo-container">
      <h3 className="pvo-title">
        Tournées du {format(parseISO(today), 'EEEE dd MMMM yyyy', { locale: fr })}
        <span className="pvo-badge">{caregivers.length} soignants · {totalPrestations} prestations</span>
      </h3>
      <div className="pvo-grid">
        {caregivers.map(c => (
          <div key={c.id} className="pvo-card">
            <div className="pvo-card-header">
              <div className="pvo-avatar">{c.name.charAt(0)}</div>
              <div>
                <strong>{c.name}</strong>
                <span className="pvo-zone">Zone opératoire</span>
              </div>
            </div>
            <div className="pvo-stats">
              <div className="pvo-stat"><UserRound size={14} /> {c.prestationCount} patients</div>
              <div className="pvo-stat"><Clock size={14} /> {c.firstStart} – {c.lastEnd}</div>
              <div className="pvo-stat"><Car size={14} /> {c.totalKm.toFixed(1)} km</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
