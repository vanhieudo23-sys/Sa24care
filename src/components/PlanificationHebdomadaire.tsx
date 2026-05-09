import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Clock, UserRound } from 'lucide-react';
import './PlanificationHebdo.css';

interface WeeklyPlanProps {
  caregiverId: string;
  caregiverName: string;
}

interface DayPlan {
  date: string;
  label: string;
  prestationCount: number;
  totalMinutes: number;
  patientNames: string[];
}

export default function PlanificationHebdomadaire({ caregiverId, caregiverName }: WeeklyPlanProps) {
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [days, setDays] = useState<DayPlan[]>([]);

  useEffect(() => {
    const result: DayPlan[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      const iso = format(d, 'yyyy-MM-dd');
      result.push({
        date: iso,
        label: format(d, 'EEEE dd MMM', { locale: fr }),
        prestationCount: Math.floor(Math.random() * 8) + 1,
        totalMinutes: Math.floor(Math.random() * 240) + 60,
        patientNames: [],
      });
    }
    setDays(result);
  }, [weekStart]);

  const prevWeek = useCallback(() => setWeekStart(d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7)), []);
  const nextWeek = useCallback(() => setWeekStart(d => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)), []);

  return (
    <div className="ph-container">
      <div className="ph-week-nav">
        <button className="ph-nav-btn" onClick={prevWeek}><ChevronLeft size={18} /></button>
        <h3 className="ph-week-title">
          Semaine du {format(weekStart, 'dd MMMM yyyy', { locale: fr })}
        </h3>
        <button className="ph-nav-btn" onClick={nextWeek}><ChevronRight size={18} /></button>
      </div>
      <p className="ph-week-sub">{caregiverName} — Planning hebdomadaire</p>
      <div className="ph-week-grid">
        {days.map(day => (
          <div key={day.date} className={`ph-day-card ${day.prestationCount > 0 ? 'has-prestations' : ''}`}>
            <div className="ph-day-header">
              <span className="ph-day-name">{format(new Date(day.date), 'EEE', { locale: fr })}</span>
              <span className="ph-day-date">{format(new Date(day.date), 'dd MMM', { locale: fr })}</span>
            </div>
            <div className="ph-day-body">
              {day.prestationCount > 0 ? (
                <>
                  <div className="ph-stat">
                    <UserRound size={14} />
                    <span>{day.prestationCount} patients</span>
                  </div>
                  <div className="ph-stat">
                    <Clock size={14} />
                    <span>{Math.floor(day.totalMinutes / 60)}h{day.totalMinutes % 60 > 0 ? day.totalMinutes % 60 + 'min' : ''}</span>
                  </div>
                </>
              ) : (
                <div className="ph-no-prestations">
                  <Calendar size={20} />
                  <span>Aucune prestation</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
