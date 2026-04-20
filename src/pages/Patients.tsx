import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { 
  Search, Plus, MapPin, Phone, Mail, Eye, Edit2, Box, Trash2, 
  Camera, Wand2, FileText, FileSpreadsheet, List, Users, Map
} from 'lucide-react';
import { getPatients, createPatient, deletePatient } from '../services/patientService';
import './Patients.css';

const Patients = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('Tous');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const data = await getPatients();
      setPatients(data || []);
    } catch (error) {
      console.error('Failed to fetch patients', error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic timeline data based on patient creation date
  const getTimelineData = () => {
    const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    const counts = new Array(12).fill(0);
    const currentYear = new Date().getFullYear();

    patients.forEach(p => {
      const date = new Date(p.createdAt || p.entryDate || Date.now());
      if (date.getFullYear() === currentYear) {
        counts[date.getMonth()]++;
      }
    });

    return months.map((m, i) => ({ month: m, count: counts[i] }));
  };

  const timelineData = getTimelineData();

  const filteredPatients = patients.filter(patient => {
    const searchStr = searchTerm.toLowerCase() || globalSearch.toLowerCase();
    const matchesSearch = 
      patient.firstName?.toLowerCase().includes(searchStr) ||
      patient.lastName?.toLowerCase().includes(searchStr) ||
      patient.phone?.toLowerCase().includes(searchStr) ||
      patient.email?.toLowerCase().includes(searchStr) ||
      patient.insuranceNumber?.toLowerCase().includes(searchStr);
    
    const matchesStatus = filterStatus === 'Tous' || patient.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const exportToCSV = () => {
    const headers = ['Nom', 'Prénom', 'Téléphone', 'Email', 'Adresse', 'Statut'];
    const rows = filteredPatients.map(p => [
      p.lastName, p.firstName, p.phone, p.email, p.address, p.status
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `export_patients_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const removePatientLocal = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) {
      setPatients(prev => prev.filter(p => p.id !== id));
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'P';
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatient, setNewPatient] = useState({ firstName: '', lastName: '', phone: '', email: '', address: '' });

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const patient = await createPatient(newPatient);
      setPatients([patient, ...patients]);
      setShowAddModal(false);
      setNewPatient({ firstName: '', lastName: '', phone: '', email: '', address: '' });
      alert('Patient ajouté avec succès !');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'ajout du patient');
    }
  };

  const deletePatientHandler = async (id: string) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce patient ?')) return;
    try {
      await deletePatient(id);
      setPatients(patients.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <Layout title="">
      <div className="patients-overview-page">
        
        {/* Header Section */}
        <div className="po-header">
          <div className="po-title">
            <h1>Gestion des Patients <span>({patients.length})</span></h1>
          </div>
          <div className="po-actions">
            <button className="icon-action-btn" onClick={() => navigate('/patients/import')} title="Import Caméra"><Camera size={18} /></button>
            <button className="icon-action-btn highlight" onClick={() => navigate('/patients/import')} title="Assistant IA"><Wand2 size={18} color="#f59e0b" /></button>
            <button className="icon-action-btn solid" onClick={() => setShowAddModal(true)} title="Ajouter Patient"><Plus size={18} color="white" /></button>
            <button className="icon-action-btn" onClick={exportToCSV} title="Exporter PDF"><FileText size={18} /></button>
            <button className="icon-action-btn" onClick={exportToCSV} title="Exporter Excel"><FileSpreadsheet size={18} color="#8b5cf6" /></button>
          </div>
        </div>

        {/* Timeline Widget */}
        <div className="po-timeline-widget">
          <h3>Nouveaux patients (2026)</h3>
          <div className="timeline-circles">
            {timelineData.map((item, idx) => (
              <div key={idx} className="timeline-item">
                <div className={`t-circle ${item.count > 0 ? 'active' : ''}`}>
                  {item.count}
                </div>
                <div className="t-line"></div>
                <div className="t-month">{item.month}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Search Bars */}
        <div className="po-search-container">
          <div className="search-row global-search">
            <input 
              type="text" 
              placeholder="Rechercher par diagnostic, assurance, AVS..." 
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
            <button className="search-submit" onClick={() => console.log('Global search:', globalSearch)}><Search size={18} /></button>
          </div>
          <div className="search-row specific-search">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              placeholder="Rechercher par nom, prénom, téléphone, email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Filters & View Toggle */}
        <div className="po-filters-bar">
           <div className="filters-left">
              <div className="f-label">Filtrer par :</div>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="Tous">Tous les statuts</option>
                <option value="ACTIVE">Actifs uniquement</option>
                <option value="INACTIVE">Inactifs uniquement</option>
              </select>
              <select><option>Tous les secteurs</option></select>
              <select><option>Toutes les assurances</option></select>
              <select><option>Tous les types</option></select>
           </div>
           <div className="view-toggle">
              <button className="active"><List size={16} /> Liste</button>
              <button onClick={() => alert('Vue Groupes bientôt disponible')}><Users size={16} /> Groupes</button>
              <button onClick={() => alert('Vue Carte bientôt disponible')}><Map size={16} /> Carte</button>
           </div>
        </div>

        {/* Patient List */}
        <div className="po-patient-list">
          {loading ? (
             <div className="p-loading">Chargement des données...</div>
          ) : filteredPatients.length === 0 ? (
             <div className="p-empty">Aucun patient ne correspond à votre recherche.</div>
          ) : (
             filteredPatients.map((patient, index) => (
                <div key={patient.id || index} className="po-patient-card animate-fade-in">
                   <div className="p-avatar-box">
                      {getInitials(patient.firstName, patient.lastName)}
                   </div>
                   
                   <div className="p-main-info">
                      <div className="p-name-row">
                         <a href={`/patients/${patient.id}`} className="p-name" onClick={(e) => { e.preventDefault(); navigate(`/patients/${patient.id}`); }}>
                            {patient.firstName} {patient.lastName}
                         </a>
                         <div className="p-quick-actions">
                            <Eye size={14} className="qa-icon purple" onClick={() => navigate(`/patients/${patient.id}`)} />
                            <Edit2 size={14} className="qa-icon blue" />
                            <Box size={14} className="qa-icon green" />
                         </div>
                         <div className="p-tags">
                            {patient.status === 'INACTIVE' && <span className="p-tag gray">Inactif</span>}
                            {patient.insuranceName && <span className="p-tag red">{patient.insuranceName}</span>}
                            {patient.address?.includes('Bienne') && <span className="p-tag gray">Bienne</span>}
                         </div>
                      </div>
                      
                      <div className="p-contact-row">
                         <span className="c-item blue-link">
                            <Phone size={12} /> {patient.phone || 'Non renseigné'}
                         </span>
                         <span className="c-item blue-link">
                            <Mail size={12} /> {patient.email || 'Non renseigné'}
                         </span>
                         <span className="c-item grey-text">
                            <MapPin size={12} /> {patient.address || 'Adresse inconnue'}
                         </span>
                      </div>
                   </div>

                   <div className="p-status-actions">
                      <span className={`status-pill ${patient.status === 'ACTIVE' ? 'active' : 'inactive'}`}>
                        {patient.status === 'ACTIVE' ? 'Actif' : 'Inactif'}
                      </span>
                      <button className="delete-btn" onClick={() => deletePatientHandler(patient.id)} title="Supprimer"><Trash2 size={16} /></button>
                   </div>
                </div>
             ))
          )}
        </div>

        {/* Add Patient Modal */}
        {showAddModal && (
          <div className="p-modal-overlay">
            <div className="p-modal">
              <div className="pm-header">
                <h2>Nouveau Patient</h2>
                <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
              </div>
              <form onSubmit={handleAddPatient} className="pm-form">
                <div className="pm-row">
                  <input type="text" placeholder="Prénom" required value={newPatient.firstName} onChange={e => setNewPatient({...newPatient, firstName: e.target.value})} />
                  <input type="text" placeholder="Nom" required value={newPatient.lastName} onChange={e => setNewPatient({...newPatient, lastName: e.target.value})} />
                </div>
                <input type="text" placeholder="Téléphone" value={newPatient.phone} onChange={e => setNewPatient({...newPatient, phone: e.target.value})} />
                <input type="email" placeholder="Email" value={newPatient.email} onChange={e => setNewPatient({...newPatient, email: e.target.value})} />
                <input type="text" placeholder="Adresse complète" value={newPatient.address} onChange={e => setNewPatient({...newPatient, address: e.target.value})} />
                <button type="submit" className="pm-submit">AJOUTER LE PATIENT</button>
              </form>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Patients;
