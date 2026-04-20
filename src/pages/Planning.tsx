import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Filter, 
  Users, MapPin, ClipboardList, Clock, UserPlus, X, Search, Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getTours, getStaff, assignShift } from '../services/planningService';
import './Planning.css';

const Planning = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('tours');
  const [tours, setTours] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTour, setSelectedTour] = useState<any>(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [toursData, staffData] = await Promise.all([getTours(), getStaff()]);
      setTours(toursData);
      setStaffList(staffData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getShiftForTour = (tour: any) => {
    return tour.shifts.find((s: any) => 
      format(new Date(s.date), 'yyyy-MM-dd') === format(currentDate, 'yyyy-MM-dd')
    );
  };

  const handleOpenAssign = (tour: any) => {
    setSelectedTour(tour);
    const existingShift = getShiftForTour(tour);
    setSelectedStaffId(existingShift ? existingShift.staffId : '');
    setShowAssignModal(true);
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId || !selectedTour) return;
    setSubmitting(true);
    try {
      await assignShift(selectedStaffId, selectedTour.id, format(currentDate, 'yyyy-MM-dd'));
      setShowAssignModal(false);
      fetchData();
    } catch (error) {
      alert('Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="">
      <div className="planning-page-v2 animate-fade-in">
        
        <div className="planning-header-v2 glass">
          <div className="planning-tabs-v2">
            <TabBtn id="tours" label="Tournées de Soins" icon={MapPin} active={activeTab} setActive={setActiveTab} />
            <TabBtn id="employees" label="Planning Personnel" icon={Users} active={activeTab} setActive={setActiveTab} />
            <TabBtn id="opas" label="Planification OPAS" icon={ClipboardList} active={activeTab} setActive={setActiveTab} />
          </div>

          <div className="planning-nav-v2">
            <div className="date-display-v2">
              <button className="nav-btn" onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 1)))}>
                <ChevronLeft size={20} />
              </button>
              <div className="current-date-v2">
                <CalendarIcon size={18} />
                <span>{format(currentDate, 'EEEE d MMMM yyyy', { locale: fr })}</span>
              </div>
              <button className="nav-btn" onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 1)))}>
                <ChevronRight size={20} />
              </button>
            </div>
            <button className="filter-pill"><Filter size={16} /> Filtres</button>
          </div>
        </div>

        <div className="planning-body-v2">
          {loading ? (
            <div className="p-loading-v2">Synchronisation des tournées...</div>
          ) : activeTab === 'tours' ? (
            <div className="tours-grid-v2 animate-fade-in">
              {tours.map(tour => {
                const shift = getShiftForTour(tour);
                return (
                  <div key={tour.id} className="tour-card-v2 glass">
                    <div className="tc-header">
                      <div className="tc-title">
                        <h4>{tour.name}</h4>
                        <span><Clock size={14} /> {tour.startTime} — {tour.endTime}</span>
                      </div>
                      <div className={`tc-status ${shift ? 'assigned' : 'pending'}`}>
                        {shift ? 'Assigné' : 'À pourvoir'}
                      </div>
                    </div>
                    <div className="tc-assignment">
                       {shift ? (
                         <div className="tc-staff-info">
                            <div className="tc-avatar">{shift.staff.firstName.charAt(0)}</div>
                            <div className="tc-staff-name">
                               <strong>{shift.staff.firstName} {shift.staff.lastName}</strong>
                               <span>{shift.staff.role}</span>
                            </div>
                         </div>
                       ) : (
                         <div className="tc-unassigned">
                            <UserPlus size={20} />
                            <span>Aucun soignant assigné</span>
                         </div>
                       )}
                    </div>
                    <div className="tc-footer">
                       <div className="tc-meta">Secteur: <strong>{tour.area || 'Nord'}</strong></div>
                       <button className="tc-action-btn" onClick={() => handleOpenAssign(tour)}>
                          {shift ? 'Modifier' : 'Assigner'}
                       </button>
                    </div>
                  </div>
                );
              })}
              <button className="add-tour-card-v2">
                 <Plus size={32} />
                 <span>Nouvelle Tournée</span>
              </button>
            </div>
          ) : (
            <div className="staff-planning-view animate-fade-in">
               <div className="search-bar-planning glass">
                  <Search size={18} />
                  <input type="text" placeholder="Rechercher un soignant dans le planning..." />
               </div>
               <div className="staff-grid-planning">
                  {staffList.map(staff => (
                    <div key={staff.id} className="staff-card-v2 glass">
                       <div className="sc-header">
                          <div className="sc-avatar">{staff.firstName.charAt(0)}</div>
                          <div className="sc-meta">
                             <h4>{staff.firstName} {staff.lastName}</h4>
                             <span>{staff.role}</span>
                          </div>
                       </div>
                       <div className="sc-status-planning">
                          <div className="status-item"><span>Statut</span><strong className="text-green">EN SERVICE</strong></div>
                          <div className="status-item"><span>Tournée</span><strong>Tournée A (Matin)</strong></div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>

      {showAssignModal && (
        <div className="modal-overlay-v2">
          <div className="modal-content-v2 glass animate-slide-up">
            <div className="modal-header-v2">
              <h3>Assignation de Tournée</h3>
              <button onClick={() => setShowAssignModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body-v2">
               <p>Sélectionnez le soignant responsable de la <strong>{selectedTour.name}</strong> pour le {format(currentDate, 'dd.MM.yyyy')}.</p>
               <div className="form-group-v2">
                  <label>Collaborateur disponible</label>
                  <select className="pd-select" value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)}>
                     <option value="">Choisir un collaborateur...</option>
                     {staffList.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>)}
                  </select>
               </div>
            </div>
            <div className="modal-footer-v2">
              <button className="secondary-btn" onClick={() => setShowAssignModal(false)}>Annuler</button>
              <button className="primary-btn" onClick={handleAssign} disabled={submitting}>Confirmer l'assignation</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

const TabBtn = ({ id, label, icon: Icon, active, setActive }: any) => (
  <button className={`p-tab-v2 ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}>
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

export default Planning;
