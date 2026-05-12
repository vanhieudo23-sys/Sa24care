import { useState, useMemo, useEffect } from 'react';
import {
  Calendar, ChevronLeft, ChevronRight, Copy, Trash2, 
  MoreHorizontal, Plus, Search, Filter, RefreshCw,
  Clock, CheckCircle2, UserCheck, AlertCircle,
  Download, FileText, Zap, Settings, Printer
} from 'lucide-react';
import { format, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import Layout from '../components/Layout';
import { YEAR_2026_PRESTATIONS } from '../data/year2026';
import './PlanningPrestations.css';

type PlanningPrestationsProps = {
  noLayout?: boolean;
  externalDate?: Date;
  excludedEmployeeIds?: string[];
  hideActions?: boolean;
};

const PlanningPrestations = ({ noLayout = false, externalDate, excludedEmployeeIds, hideActions = false }: PlanningPrestationsProps) => {
  /* --- State --- */
  const [currentDate, setCurrentDate] = useState(externalDate || new Date(2026, 0, 1));

  /* Sync with external date from hub */
  useEffect(() => {
    if (externalDate) setCurrentDate(externalDate);
  }, [externalDate]);

  const [missions, setMissions] = useState<any[]>(() => {
    return (YEAR_2026_PRESTATIONS as any[]).map(p => ({
      ...p,
      status: p.status || 'planned',
      isDuplicate: false
    }));
  });

  const employees = useMemo(() => {
    const empMap = new Map<string, any>();
    const excludeSet = new Set(excludedEmployeeIds || []);
    missions.forEach((p, idx) => {
      if (p.employeeId && !empMap.has(p.employeeId) && !excludeSet.has(p.employeeId)) {
        empMap.set(p.employeeId, {
          id: p.employeeId,
          name: p.employeeName,
          role: idx % 2 === 0 ? 'Infirmier' : 'ASSC'
        });
      }
    });
    return Array.from(empMap.values());
  }, [missions, excludedEmployeeIds]);

  /* --- Optimized Filtering --- */
  const missionsToday = useMemo(() => {
    const ds = format(currentDate, 'yyyy-MM-dd');
    return missions.filter(m => m.date === ds);
  }, [missions, currentDate]);

  /* Seulement les employés ayant des prestations aujourd'hui (vue équipe) */
  const employeesToday = useMemo(() => {
    if (!hideActions) return employees;
    const ds = format(currentDate, 'yyyy-MM-dd');
    const empIds = new Set(missions.filter(m => m.date === ds).map(m => m.employeeId));
    return employees.filter(e => empIds.has(e.id));
  }, [employees, missions, currentDate, hideActions]);

  /* --- Logic --- */
  const deleteMission = (id: string) => {
    setMissions(prev => prev.filter(m => m.id !== id));
  };

  const duplicateMission = (mission: any) => {
    const newMission = { 
      ...mission, 
      id: `copy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
      isDuplicate: true 
    };
    setMissions(prev => [...prev, newMission]);
  };

  const addMission = (empId: string, empName: string) => {
    const ds = format(currentDate, 'yyyy-MM-dd');
    const newMission = {
      id: `new-${Date.now()}`,
      employeeId: empId,
      employeeName: empName,
      patientName: 'Nouveau Patient',
      patientId: 'new-pat',
      date: ds,
      startTime: '08:00',
      endTime: '08:30',
      durationMinutes: 30,
      code: 'SOINS',
      type: 'soins',
      status: 'pending'
    };
    setMissions(prev => [...prev, newMission]);
  };

  const copyDayToNext = () => {
    const ds = format(currentDate, 'yyyy-MM-dd');
    const nextDate = addDays(currentDate, 1);
    const nextDs = format(nextDate, 'yyyy-MM-dd');
    
    const todayMissions = missions.filter(m => m.date === ds);
    const nextMissions = todayMissions.map(m => ({
      ...m,
      id: `copy-${nextDs}-${m.id}-${Math.random().toString(36).substr(2, 5)}`,
      date: nextDs
    }));
    
    setMissions(prev => [...prev, ...nextMissions]);
    setCurrentDate(nextDate);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    const title = `PLANNING_${format(currentDate, 'yyyy-MM-dd')}`;
    
    doc.setFontSize(16);
    doc.text(`Planning du ${format(currentDate, 'dd MMMM yyyy', { locale: fr })}`, 14, 15);
    
    const tableData = missionsToday.map(m => [
      m.employeeName,
      m.startTime,
      m.endTime,
      m.patientName,
      m.code,
      m.durationMinutes + ' min'
    ]);

    autoTable(doc, {
      startY: 25,
      head: [['Employé', 'Début', 'Fin', 'Patient', 'Code', 'Durée']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save(`${title}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  /* --- Render --- */
  const header = (
    <div className="adm-header">
      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="zen-btn-icon" onClick={() => setCurrentDate(subDays(currentDate, 1))}><ChevronLeft size={18}/></button>
          <button className="zen-btn-icon" onClick={() => setCurrentDate(addDays(currentDate, 1))}><ChevronRight size={18}/></button>
        </div>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 900 }}>{format(currentDate, 'EEEE d MMMM yyyy', { locale: fr }).toUpperCase()}</h2>
      </div>

      {!hideActions && (
        <div className="adm-copy-group">
          <button className="adm-copy-btn" onClick={copyDayToNext}>COPIER VERS DEMAIN</button>
          <button className="adm-copy-btn">COPIER SEMAINE</button>
          <div style={{ width: 1, height: 24, background: '#e2e8f0', margin: '0 8px' }} />
          <button className="btn-primary" onClick={() => alert("Optimisation lancée...")} style={{ background: '#3b82f6', color: '#fff', padding: '8px 16px', borderRadius: 8, border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
            <Zap size={16}/> AUTO-PLANIFIER
          </button>
        </div>
      )}
    </div>
  );

  const mainBoard = (
    <div className="adm-board" style={hideActions ? { flex: 1 } : undefined}>
      {employeesToday.map(emp => (
        <div key={emp.id} className="adm-column">
          <div className="adm-col-header">
            <div className="adm-avatar" style={{ background: emp.role === 'Infirmier' ? '#3b82f6' : '#10b981' }}>
              {(emp.name || 'U')[0]}
            </div>
            <div className="adm-col-info">
              <span className="name">{emp.name || 'Inconnu'}</span>
              <span className="role">{emp.role}</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {missionsToday
              .filter(m => m.employeeId === emp.id)
              .sort((a,b) => (a.startTime || '').localeCompare(b.startTime || ''))
              .map(m => (
                <motion.div 
                  key={m.id} 
                  className={`adm-card ${m.isDuplicate ? 'is-new' : ''}`}
                  initial={m.isDuplicate ? { scale: 0.9, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <div className="c-header">
                    <span className="c-time">{m.startTime} - {m.endTime}</span>
                    <div className="adm-card-actions">
                      <button className="adm-mini-btn" title="Doubler" onClick={() => duplicateMission(m)}><Copy size={10}/></button>
                      <button className="adm-mini-btn del" title="Supprimer" onClick={() => deleteMission(m.id)}><Trash2 size={10}/></button>
                    </div>
                  </div>
                  <span className="c-patient">{m.patientName}</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="c-code">{m.code || 'SOINS'} • {m.durationMinutes}min</span>
                    {m.status === 'validated' && <CheckCircle2 size={12} style={{ color: '#10b981' }} />}
                  </div>
                </motion.div>
              ))}
            
            <button 
              className="adm-add-btn"
              onClick={() => addMission(emp.id, emp.name)}
            >
              + AJOUTER PRESTATION
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const totalHoursToday = useMemo(() => {
    const totalMinutes = missionsToday.reduce((acc, m) => acc + (m.durationMinutes || 0), 0);
    return (totalMinutes / 60).toFixed(1);
  }, [missionsToday]);

  const sidebar = !hideActions ? (
    <aside className="adm-alerts">
      <div className="adm-alert-tag">
        <AlertCircle size={14} /> {missionsToday.length > 15 ? 'ALERTES DE SURCHARGE' : 'PLANNING OPTIMISÉ'}
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h3 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>STATISTIQUES JOUR</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>Missions</span><strong>{missionsToday.length}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>Heures totales</span><strong>{totalHoursToday}h</strong></div>
          </div>
        </div>

        <div style={{ padding: 16, background: '#eff6ff', borderRadius: 12, border: '1px solid #dbeafe' }}>
          <h4 style={{ fontSize: '0.7rem', fontWeight: 800, color: '#1e40af', marginBottom: 8 }}>RAPPEL QUALITÉ</h4>
          <p style={{ fontSize: '0.65rem', color: '#1e40af', lineHeight: 1.5 }}>Vérifiez les qualifications requises pour les prestations de type B.</p>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <button className="btn-secondary" onClick={handleExportPDF} style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8, cursor: 'pointer' }}>
          <Download size={16}/> EXPORTER PDF
        </button>
        <button className="btn-secondary" onClick={handlePrint} style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
          <Printer size={16}/> IMPRIMER
        </button>
      </div>
    </aside>
  ) : null;

  const content = (
    <div className="adm-container">
      {header}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {mainBoard}
        {sidebar}
      </div>
    </div>
  );

  return noLayout ? content : <Layout title="Planification Admin - SA24">{content}</Layout>;
};

export default PlanningPrestations;
