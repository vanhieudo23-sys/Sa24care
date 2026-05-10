import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Calendar as CalendarIcon, ChevronRight, 
  Users, MapPin, Clock, UserPlus, Search, Plus
} from 'lucide-react';
import './Planning.css';

const Planning = () => {
  const [activeTab, setActiveTab] = useState('tours');

  // Staff data
  const staffList = [
    { id: '1', name: 'Elvira Hardy', role: 'Infirmière', status: 'En service', color: '#0ea5e9' },
    { id: '2', name: 'Serafino COSTANZA', role: 'Aide-Soignant', status: 'En service', color: '#f59e0b' },
    { id: '3', name: 'Van Hieu', role: 'Soignant', status: 'En service', color: '#10b981' },
  ];

  const tours = [
    { id: 'A', name: 'Tournée A (Matin)', time: '08:00 - 12:30', staff: 'Elvira Hardy', status: 'Assigné' },
    { id: 'B', name: 'Tournée B (Matin)', time: '07:30 - 11:45', staff: 'Serafino COSTANZA', status: 'Assigné' },
    { id: 'C', name: 'Tournée C (Soir)', time: '17:00 - 21:30', staff: 'Van Hieu', status: 'Assigné' },
    { id: 'D', name: 'Tournée D (Nuit)', time: '22:00 - 06:00', staff: null, status: 'À pourvoir' },
  ];

  return (
    <Layout title="" showBack>
      <div className="cf-planning-view cf-page-habit">
        
        <header className="planning-header-premium">
           <div className="plan-title-box">
              <div className="plan-icon-badge"><CalendarIcon size={28} /></div>
              <div>
                <h1 className="plan-main-title">Planning des Soins <span className="date-pill">22 Avril 2026</span></h1>
                <p className="plan-subtitle">Assignation des tournées et gestion des horaires en temps réel.</p>
              </div>
           </div>
           <div className="plan-header-controls">
              <button className="cf-btn cf-btn-secondary"><CalendarIcon size={18} /> Vue Mensuelle</button>
              <button className="cf-btn cf-btn-primary"><Plus size={18} /> Nouvelle Tournée</button>
           </div>
        </header>

        <div className="cf-pills-nav">
           <button className={`cf-pill-btn ${activeTab === 'tours' ? 'active' : ''}`} onClick={() => setActiveTab('tours')}>
              <MapPin size={18} /> Tournées
           </button>
           <button className={`cf-pill-btn ${activeTab === 'personnel' ? 'active' : ''}`} onClick={() => setActiveTab('personnel')}>
              <Users size={18} /> Personnel
           </button>
        </div>

        <div className="planning-content-v4">
           {activeTab === 'tours' && (
              <div className="tours-grid-v4 animate-fade-in">
                 {tours.map(t => (
                    <div key={t.id} className={`tour-card-v4 ${t.staff ? '' : 'unassigned'}`}>
                       <div className="tc-header">
                          <div className="tc-title">
                             <strong>{t.name}</strong>
                             <span><Clock size={14} /> {t.time}</span>
                          </div>
                          <span className={`status-tag ${t.status.toLowerCase().replace(' ', '-')}`}>
                             {t.status}
                          </span>
                       </div>
                       <div className="tc-body">
                          {t.staff ? (
                             <div className="tc-staff">
                                <div className="tc-avatar" style={{ background: '#0ea5e9' }}>{t.staff[0]}</div>
                                <div className="tc-staff-info">
                                   <strong>{t.staff}</strong>
                                   <span>Responsable</span>
                                </div>
                             </div>
                          ) : (
                             <div className="tc-empty">
                                <UserPlus size={20} />
                                <span>Aucun soignant assigné</span>
                             </div>
                          )}
                       </div>
                       <div className="tc-footer">
                          <button className="tc-edit-btn">
                             {t.staff ? 'Modifier' : 'Assigner'}
                          </button>
                       </div>
                    </div>
                 ))}
              </div>
           )}

           {activeTab === 'personnel' && (
              <div className="staff-planning-v4 animate-fade-in">
                 <div className="staff-search-v4">
                    <Search size={18} />
                    <input type="text" placeholder="Rechercher un collaborateur..." />
                 </div>
                 <div className="staff-grid-v4">
                    {staffList.map(s => (
                       <div key={s.id} className="staff-plan-card">
                          <div className="spc-left">
                             <div className="spc-avatar" style={{ background: s.color }}>{s.name[0]}</div>
                             <div className="spc-info">
                                <strong>{s.name}</strong>
                                <span>{s.role}</span>
                             </div>
                          </div>
                          <div className="spc-status">
                             <span className="status-pill-v4 actif">{s.status}</span>
                          </div>
                          <button className="icon-btn-v4"><ChevronRight size={18} /></button>
                       </div>
                    ))}
                 </div>
              </div>
           )}
        </div>

      </div>
    </Layout>
  );
};

export default Planning;
