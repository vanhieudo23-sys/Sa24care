import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Calendar, Clock, User, MessageSquare, AlertCircle, CheckCircle2, 
  MapPin, ChevronRight, Bell, Menu, Search, Send, Filter
} from 'lucide-react';
import './StaffDashboard.css';

const StaffDashboard = () => {
  const [activeTab, setActiveTab] = useState('planning');
  
  const visits = [
    { id: 1, time: '08:00', patient: 'Janine Houmard', task: 'Soins de base & Pansement', status: 'completed' },
    { id: 2, time: '09:30', patient: 'Marc Dubois', task: 'Contrôle Glycémique & Insuline', status: 'current' },
    { id: 3, time: '11:00', patient: 'Marie Muller', task: 'Aide à la toilette', status: 'upcoming' },
  ];

  return (
    <Layout title="Espace Soignant">
      <div className="staff-dashboard-v2">
        
        {/* Mobile-friendly Header */}
        <header className="sd-header">
           <div className="sd-welcome">
              <h1>Bonjour, Sophie</h1>
              <p>Voici votre tournée du 19 Avril 2026</p>
           </div>
           <div className="sd-badges">
              <div className="sd-badge blue"><Bell size={18}/> <span>3</span></div>
           </div>
        </header>

        {/* Action Tabs (Mobile Navigation) */}
        <nav className="sd-tabs">
           <button className={activeTab === 'planning' ? 'active' : ''} onClick={() => setActiveTab('planning')}>Ma Tournée</button>
           <button className={activeTab === 'messages' ? 'active' : ''} onClick={() => setActiveTab('messages')}>Coordination</button>
           <button className={activeTab === 'alerts' ? 'active' : ''} onClick={() => setActiveTab('alerts')}>Urgences</button>
        </nav>

        <div className="sd-content animate-fade-in">
           {activeTab === 'planning' && (
             <div className="sd-planning-view">
                <div className="sd-stats-strip">
                   <div className="s-strip-item"><strong>8</strong><span>Visites</span></div>
                   <div className="s-strip-item"><strong>4.5h</strong><span>Temps estimé</span></div>
                   <div className="s-strip-item"><strong>2</strong><span>Soins complexes</span></div>
                </div>

                <div className="visit-timeline">
                   {visits.map(visit => (
                     <div key={visit.id} className={`visit-card-v2 ${visit.status}`}>
                        <div className="v-time">
                           <strong>{visit.time}</strong>
                           <div className="v-indicator"></div>
                        </div>
                        <div className="v-main">
                           <div className="v-info">
                              <h3>{visit.patient}</h3>
                              <p>{visit.task}</p>
                              <div className="v-tags">
                                 <span className="v-tag"><MapPin size={12}/> Lausanne</span>
                                 <span className="v-tag"><Clock size={12}/> 45 min</span>
                              </div>
                           </div>
                           <div className="v-action">
                              {visit.status === 'completed' ? (
                                <CheckCircle2 size={24} color="#10b981" />
                              ) : (
                                <button className="start-visit-btn">Démarrer</button>
                              )}
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           )}

           {activeTab === 'messages' && (
             <div className="sd-messages-view">
                <div className="chat-container-v2">
                   <div className="chat-msg system">
                      <div className="msg-content">
                         <AlertCircle size={14} />
                         <span>Hospitalisation : Janine Houmard (08:00) annulé.</span>
                      </div>
                   </div>
                   <div className="chat-msg received">
                      <div className="msg-bubble">
                         <strong>Dr. Simon</strong>
                         <p>Bonjour Sophie, merci de vérifier la plaie de Marc Dubois ce matin.</p>
                         <span className="msg-time">07:45</span>
                      </div>
                   </div>
                   <div className="chat-msg sent">
                      <div className="msg-bubble">
                         <p>C'est noté, je vous ferai un retour après la visite.</p>
                         <span className="msg-time">07:50</span>
                      </div>
                   </div>
                </div>
                <div className="chat-input-v2">
                   <input type="text" placeholder="Votre message..." />
                   <button><Send size={20}/></button>
                </div>
             </div>
           )}
        </div>
      </div>
    </Layout>
  );
};

export default StaffDashboard;
