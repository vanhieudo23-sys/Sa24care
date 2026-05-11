import { useState, useMemo, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  Users, UserPlus, Search, Briefcase, 
  Edit2, Trash2, Download, 
  Clock, CreditCard, ShieldCheck, FileText, Plus, X, 
  CheckCircle, Mail, Phone, MapPin, Smartphone,
  Calendar, Globe, Heart, AlertCircle, Save, Upload,
  Fingerprint, Banknote, Landmark, User, Sparkles, FileSearch,
  ClipboardList, Stethoscope, RefreshCw
} from 'lucide-react';
import { getStaff } from '../services';
import './GestionEmployes.css';

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  gender?: string;
  maidenName?: string;
  role: string;
  team: string;
  status: 'Actif' | 'Inactif' | 'Absent';
  email: string;
  phone: string;
  mobile: string;
  address: string;
  npa: string;
  city: string;
  birthDate: string;
  nationality: string;
  hiringDate: string;
  endDate?: string;
  authCode: string;
  avsNumber: string;
  iban: string;
  bankName: string;
  accountHolder: string;
  workPermit: string;
  canton: string;
  maritalStatus: string;
  hasChildren: boolean;
  childCount: number;
  spouseName?: string;
  emergencyContact: {
    name: string;
    phone: string;
  };
  skills: string[];
}

const GestionEmployes = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterRole, setFilterRole] = useState('Tous');
  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeDrawerTab, setActiveDrawerTab] = useState('personnel');
  const [employeeDocs, setEmployeeDocs] = useState<Record<string, {url?: string; uploaded: boolean}>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [showAIScan, setShowAIScan] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 50;

  const fetchStaff = async (page = 1, search = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await getStaff({
        page,
        limit: itemsPerPage,
        search
      });

      if (response.staff && response.pagination) {
        setEmployees(response.staff);
        setTotalPages(response.pagination.totalPages);
        setTotalItems(response.pagination.total);
      } else {
        setEmployees(Array.isArray(response) ? response : []);
        setTotalPages(1);
        setTotalItems(Array.isArray(response) ? response.length : 0);
      }
    } catch (err: any) {
      setError(err?.message || 'Erreur lors du chargement des employés');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchStaff(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch]);

  const filteredEmployees = employees; // Filtering is now done server-side

  const handleEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setShowDrawer(true);
    setActiveDrawerTab('personnel');
  };

  const handleAddNew = () => {
    setSelectedEmployee(null);
    setShowDrawer(true);
    setActiveDrawerTab('personnel');
    setEmployeeDocs({});
  };

  async function uploadEmployeeDoc(docType: string, docName: string) {
    if (!selectedEmployee) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.jpg,.jpeg,.png';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('employeeId', selectedEmployee.id.toString());
      formData.append('documentType', docType);
      formData.append('documentName', docName);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/employees/documents/upload', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });
        if (res.ok) {
          setEmployeeDocs(prev => ({ ...prev, [docType]: { uploaded: true } }));
          showToastMsg('Document téléversé avec succès');
        } else {
          showToastMsg('Erreur lors du téléversement');
        }
      } catch {
        showToastMsg('Erreur réseau');
      }
    };
    input.click();
  }

  function showToastMsg(msg: string) {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }

  const handleAIStart = () => {
    setShowAIScan(true);
  };

  const simulateAIExtraction = () => {
    setIsExtracting(true);
    setTimeout(() => {
      // Dummy extracted data
      const extractedData = {
        firstName: 'Van',
        lastName: 'Hieu',
        birthDate: '1985-03-15',
        nationality: 'Suisse',
        address: "Rue de l'Envers 19",
        npa: '2605',
        city: 'Sonceboz',
        avsNumber: '756.0001.0001.01',
        role: 'Directeur',
        status: 'Actif' as const,
        team: 'Direction',
        email: 'van.hieu@sa24.ch',
        mobile: '079 952 41 22',
        phone: '032 952 41 22',
        hiringDate: '2018-01-01',
        authCode: '1001',
        iban: 'CH89 0900 0000 1234 5678 9',
        bankName: 'BCGE',
        accountHolder: 'Van Hieu',
        workPermit: 'C',
        canton: 'BE',
        maritalStatus: 'Marié',
        hasChildren: true,
        childCount: 2,
        emergencyContact: { name: 'Madame Hieu', phone: '079 000 00 01' },
        skills: ['Direction', 'Management']
      };
      
      setSelectedEmployee(extractedData as Employee);
      setIsExtracting(false);
      setShowAIScan(false);
      showToastMsg('Données extraites par AI avec succès');
    }, 3000);
  };

  const handleSaveEmployee = () => {
    // In a real app, we'd gather form values. 
    // Here we'll simulate saving the selectedEmployee (which might be pre-filled by AI)
    if (selectedEmployee && !employees.find(e => e.id === selectedEmployee.id)) {
      // It's a new one (created via AI for example)
      setEmployees(prev => [...prev, { ...selectedEmployee, id: prev.length + 1 }]);
    } else if (!selectedEmployee) {
      // It's a manual new one (dummy data for now)
      const newEmp: Employee = {
        id: employees.length + 1,
        firstName: (document.querySelector('input[placeholder="Prénom"]') as HTMLInputElement)?.value || 'Nouveau',
        lastName: (document.querySelector('input[placeholder="Nom de famille"]') as HTMLInputElement)?.value || 'Collaborateur',
        role: (document.querySelector('select') as HTMLSelectElement)?.value || 'Infirmier Diplômé (ID)',
        team: 'Équipe Soins A',
        status: 'Actif',
        email: 'new@sa24care.ch',
        phone: '',
        mobile: '',
        address: '',
        npa: '',
        city: '',
        birthDate: '1990-01-01',
        nationality: 'Suisse',
        hiringDate: new Date().toISOString().split('T')[0],
        authCode: '0000',
        avsNumber: '',
        iban: '',
        bankName: '',
        accountHolder: '',
        workPermit: 'C',
        canton: 'GE',
        maritalStatus: 'Célibataire',
        hasChildren: false,
        childCount: 0,
        emergencyContact: { name: '', phone: '' },
        skills: []
      };
      setEmployees(prev => [...prev, newEmp]);
    }
    setShowDrawer(false);
    showToastMsg('Dossier collaborateur enregistré');
  };

  const drawerTabs = [
    { id: 'personnel', label: 'Personnel', icon: User },
    { id: 'emploi', label: 'Emploi', icon: Briefcase },
    { id: 'legal', label: 'Légal & Fin.', icon: CreditCard },
    { id: 'famille', label: 'Famille', icon: Heart },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  const content = (
    <div className="ge-v7-container cf-hub-root">
      {!noLayout && (
        <header className="section-header-v7">
           <div>
              <h1 className="plan-main-title">Gestion des Employés</h1>
              <p className="plan-subtitle">Administration centralisée du personnel RH et des compétences.</p>
           </div>
           <div className="header-actions">
              <button className="cf-btn cf-btn-secondary"><Download size={16} /> Exporter</button>
              <button className="cf-btn cf-btn-primary" onClick={handleAddNew}><Plus size={18} /> Nouveau Collaborateur</button>
           </div>
        </header>
      )}

      <div className="ge-v7-stats-grid">
        <div className="ge-v7-stat-card">
          <div className="ge-v7-stat-icon" style={{ color: 'var(--cf-primary)', background: 'var(--cf-primary-soft)' }}><Users size={20} /></div>
          <div className="ge-v7-stat-content">
            <span className="ge-v7-stat-value">{employees.length}</span>
            <span className="ge-v7-stat-label">Total Employés</span>
          </div>
        </div>
        <div className="ge-v7-stat-card">
          <div className="ge-v7-stat-icon" style={{ color: 'var(--cf-success)', background: 'var(--cf-success-bg)' }}><CheckCircle size={20} /></div>
          <div className="ge-v7-stat-content">
            <span className="ge-v7-stat-value">{employees.filter(e => e.status === 'Actif').length}</span>
            <span className="ge-v7-stat-label">Actifs</span>
          </div>
        </div>
        <div className="ge-v7-stat-card">
          <div className="ge-v7-stat-icon" style={{ color: 'var(--cf-warning)', background: 'var(--cf-warning-bg)' }}><Clock size={20} /></div>
          <div className="ge-v7-stat-content">
            <span className="ge-v7-stat-value">{employees.filter(e => e.status === 'Absent').length}</span>
            <span className="ge-v7-stat-label">Absents</span>
          </div>
        </div>
      </div>

      <div className="ge-v7-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '2rem', flexWrap: 'wrap' }}>
        <div className="search-bar-v4">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, email, rôle..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="cf-pills-nav">
            <button 
              className={`cf-pill-btn ${filterRole === 'Tous' ? 'active' : ''}`}
              onClick={() => setFilterRole('Tous')}
            >
              Tous
            </button>
            <button 
              className={`cf-pill-btn ${filterRole === 'Infirmiers' ? 'active' : ''}`}
              onClick={() => setFilterRole('Infirmiers')}
            >
              Infirmiers
            </button>
            <button 
              className={`cf-pill-btn ${filterRole === 'ASSC' ? 'active' : ''}`}
              onClick={() => setFilterRole('ASSC')}
            >
              ASSC
            </button>
            <button 
              className={`cf-pill-btn ${filterRole === 'Aide-soignante' ? 'active' : ''}`}
              onClick={() => setFilterRole('Aide-soignante')}
            >
              Aide-soignante
            </button>
            <button 
              className={`cf-pill-btn ${filterRole === 'Aide ménage' ? 'active' : ''}`}
              onClick={() => setFilterRole('Aide ménage')}
            >
              Aide ménage
            </button>
            <button 
              className={`cf-pill-btn ${filterRole === 'Stagiaire' ? 'active' : ''}`}
              onClick={() => setFilterRole('Stagiaire')}
            >
              Stagiaire
            </button>
          </div>
          {noLayout && (
            <button className="cf-btn cf-btn-primary cf-btn-sm" onClick={handleAddNew}><Plus size={16} /> Nouveau</button>
          )}
        </div>
      </div>

      <div className="ge-v7-table-container">
        <table className="ge-v7-table">
          <thead>
            <tr>
              <th>Collaborateur</th>
              <th>Rôle & Équipe</th>
              <th>Contact</th>
              <th>Statut</th>
              <th>Date d'entrée</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '60px' }}>
                <RefreshCw size={32} className="spin-icon mb-12" />
                <p>Chargement des collaborateurs...</p>
              </td></tr>
            ) : error ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                <AlertCircle size={32} style={{ marginBottom: 12 }} />
                <p>{error}</p>
              </td></tr>
            ) : filteredEmployees.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '60px' }}>
                <Users size={48} style={{ opacity: 0.1, marginBottom: 12 }} />
                <p>Aucun collaborateur trouvé.</p>
              </td></tr>
            ) : (
              filteredEmployees.map(emp => (
                <tr key={emp.id} onClick={() => handleEdit(emp)} className="clickable-row">
                  <td>
                    <div className="ge-v7-user-cell">
                      <div className="ge-v7-avatar" style={{ background: `linear-gradient(135deg, #6366f1, #a855f7)` }}>
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div className="ge-v7-user-info">
                        <strong>{emp.firstName} {emp.lastName}</strong>
                        <span>ID: EMP-{emp.id.toString().padStart(4, '0')}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="ge-v7-role-cell">
                      <div className="ge-v7-role-tag">{emp.role}</div>
                      <div className="ge-v7-team-name">{emp.team}</div>
                    </div>
                  </td>
                  <td>
                    <div className="ge-v7-contact-cell">
                      <div><Mail size={12} /> {emp.email}</div>
                      <div><Phone size={12} /> {emp.mobile}</div>
                    </div>
                  </td>
                  <td>
                    <div className={`ge-v7-status-badge ${(emp.status || 'Actif').toLowerCase()}`}>
                      <div className="status-dot" />
                      {emp.status || 'Actif'}
                    </div>
                  </td>
                  <td>
                    <div className="ge-v7-date-cell">
                      <Calendar size={14} />
                      {emp.hiringDate ? new Date(emp.hiringDate).toLocaleDateString('fr-CH') : '-'}
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="ge-v7-action-buttons">
                      <button className="ge-v7-icon-btn"><Edit2 size={14} /></button>
                      <button className="ge-v7-icon-btn delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showDrawer && (
          <>
            <motion.div 
              className="ge-v7-drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDrawer(false)}
            />
            <motion.div 
              className="ge-v7-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="ge-v7-drawer-header">
                <div className="ge-v7-drawer-title">
                  <div className="header-avatar">
                    {selectedEmployee ? `${selectedEmployee.firstName[0]}${selectedEmployee.lastName[0]}` : <UserPlus size={24} />}
                  </div>
                  <div>
                    <h3>{selectedEmployee ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}` : 'Nouveau Collaborateur'}</h3>
                    <p>{selectedEmployee ? selectedEmployee.role : 'Ajouter un nouveau membre à l\'équipe'}</p>
                  </div>
                </div>
                <div className="ge-v7-header-btns">
                  {!selectedEmployee && (
                    <button className="ge-v7-ai-btn" onClick={handleAIStart} title="Extraire depuis document (AI)">
                      <Sparkles size={16} /> <span>AI Scan</span>
                    </button>
                  )}
                  <button className="ge-v7-close-btn" onClick={() => setShowDrawer(false)}><X size={20} /></button>
                </div>
              </div>

              <div className="ge-v7-drawer-tabs">
                {drawerTabs.map(tab => (
                  <button 
                    key={tab.id}
                    className={`drawer-tab ${activeDrawerTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveDrawerTab(tab.id)}
                  >
                    <tab.icon size={18} strokeWidth={2.5} />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="ge-v7-drawer-content">
                {activeDrawerTab === 'personnel' && (
                  <div className="ge-v7-form-section">
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Nom</label>
                        <input type="text" defaultValue={selectedEmployee?.lastName} placeholder="Nom" />
                      </div>
                      <div className="form-group">
                        <label>Prénom</label>
                        <input type="text" defaultValue={selectedEmployee?.firstName} placeholder="Prénom" />
                      </div>
                    </div>
                    
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Nom de jeune fille</label>
                        <input type="text" defaultValue={selectedEmployee?.maidenName} placeholder="Optionnel" />
                      </div>
                      <div className="form-group">
                        <label>Sexe</label>
                        <select defaultValue={selectedEmployee?.gender || 'F'}>
                          <option value="F">Femme</option>
                          <option value="M">Homme</option>
                          <option value="O">Autre</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Date de naissance</label>
                        <input type="date" defaultValue={selectedEmployee?.birthDate} />
                      </div>
                      <div className="form-group">
                        <label>Nationalité</label>
                        <div className="input-with-icon">
                          <Globe size={14} />
                          <input type="text" defaultValue={selectedEmployee?.nationality} placeholder="Nationalité" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="form-divider">Coordonnées de Contact</div>
                    
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Téléphone fixe</label>
                        <div className="input-with-icon">
                          <Phone size={14} />
                          <input type="tel" defaultValue={selectedEmployee?.phone} placeholder="+41..." />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Mobile</label>
                        <div className="input-with-icon">
                          <Smartphone size={14} />
                          <input type="tel" defaultValue={selectedEmployee?.mobile} placeholder="+41..." />
                        </div>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Email professionnel</label>
                      <div className="input-with-icon">
                        <Mail size={14} />
                        <input type="email" defaultValue={selectedEmployee?.email} placeholder="email@sa24care.ch" />
                      </div>
                    </div>
                    
                    <div className="form-divider">Adresse Résidentielle</div>
                    <div className="form-group">
                      <label>Rue et Numéro</label>
                      <div className="input-with-icon">
                        <MapPin size={14} />
                        <input type="text" defaultValue={selectedEmployee?.address} placeholder="Adresse complète" />
                      </div>
                    </div>
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>NPA</label>
                        <input type="text" defaultValue={selectedEmployee?.npa} placeholder="Code postal" />
                      </div>
                      <div className="form-group">
                        <label>Localité</label>
                        <input type="text" defaultValue={selectedEmployee?.city} placeholder="Ville" />
                      </div>
                    </div>
                  </div>
                )}

                {activeDrawerTab === 'emploi' && (
                  <div className="ge-v7-form-section">
                    <div className="form-group">
                      <label>Rôle Professionnel</label>
                      <div className="input-with-icon">
                        <Stethoscope size={14} />
                        <select defaultValue={selectedEmployee?.role}>
                          <option>Directeur</option>
                          <option>Infirmier Diplômé (ID)</option>
                          <option>ASSC</option>
                          <option>Auxiliaire de santé</option>
                          <option>Administration</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Équipe / Secteur</label>
                      <div className="input-with-icon">
                        <Users size={14} />
                        <select defaultValue={selectedEmployee?.team}>
                          <option>Équipe Soins A</option>
                          <option>Équipe Soins B</option>
                          <option>Équipe Nuit</option>
                          <option>Administration</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Date d'embauche</label>
                        <input type="date" defaultValue={selectedEmployee?.hiringDate} />
                      </div>
                      <div className="form-group">
                        <label>Taux d'activité</label>
                        <div className="input-with-icon">
                          <ClipboardList size={14} />
                          <input type="text" defaultValue="100%" placeholder="100%" />
                        </div>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Code d'authentification</label>
                      <div className="input-with-icon">
                        <Fingerprint size={14} />
                        <input type="text" defaultValue={selectedEmployee?.authCode} placeholder="Badge ID" />
                      </div>
                    </div>

                    <div className="form-divider">Compétences & Qualifications</div>
                    <div className="skills-area">
                      {['Soins complexes', 'Soins techniques', 'Soins de base', 'Palliatif', 'Gériatrie', 'Pédiatrie', 'Psychiatrie', 'Hygiène', 'Mobilité', 'Aide ménage', 'First Aid', 'Permis de conduire'].map(skill => (
                        <label key={skill} className="skill-checkbox">
                          <input type="checkbox" defaultChecked={selectedEmployee?.skills.includes(skill)} />
                          <span>{skill}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {activeDrawerTab === 'legal' && (
                  <div className="ge-v7-form-section">
                    <div className="form-group">
                      <label>Numéro AVS (Suisse)</label>
                      <div className="input-with-icon">
                        <ShieldCheck size={14} />
                        <input type="text" defaultValue={selectedEmployee?.avsNumber} placeholder="756.xxxx.xxxx.xx" />
                      </div>
                    </div>
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Permis de travail</label>
                        <select defaultValue={selectedEmployee?.workPermit}>
                          <option>C (Établissement)</option>
                          <option>B (Résident)</option>
                          <option>G (Frontalier)</option>
                          <option>L (Court séjour)</option>
                          <option>N / F / S</option>
                          <option>Suisse (Nationalité)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Canton d'imposition</label>
                        <select defaultValue={selectedEmployee?.canton}>
                          <option>GE</option>
                          <option>VD</option>
                          <option>NE</option>
                          <option>FR</option>
                          <option>VS</option>
                          <option>JU</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-divider">Informations Bancaires</div>
                    <div className="form-group">
                      <label>IBAN</label>
                      <div className="input-with-icon">
                        <Banknote size={14} />
                        <input type="text" defaultValue={selectedEmployee?.iban} placeholder="CH89..." />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Nom de la banque</label>
                      <div className="input-with-icon">
                        <Landmark size={14} />
                        <input type="text" defaultValue={selectedEmployee?.bankName} placeholder="Nom de l'établissement" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Titulaire du compte</label>
                      <input type="text" defaultValue={selectedEmployee?.accountHolder} placeholder="Prénom Nom" />
                    </div>
                  </div>
                )}

                {activeDrawerTab === 'famille' && (
                  <div className="ge-v7-form-section">
                    <div className="form-group">
                      <label>Statut Marital</label>
                      <select defaultValue={selectedEmployee?.maritalStatus}>
                        <option>Célibataire</option>
                        <option>Marié(e)</option>
                        <option>Divorcé(e)</option>
                        <option>Veuf/Veuve</option>
                        <option>Partenariat enregistré</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Nom du conjoint (si applicable)</label>
                      <input type="text" defaultValue={selectedEmployee?.spouseName} placeholder="Prénom Nom" />
                    </div>
                    <div className="form-group-row">
                      <div className="form-group">
                        <label>Nombre d'enfants</label>
                        <input type="number" defaultValue={selectedEmployee?.childCount} min="0" />
                      </div>
                      <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', paddingTop: '20px' }}>
                        <input type="checkbox" defaultChecked={selectedEmployee?.hasChildren} id="hasChildren" />
                        <label htmlFor="hasChildren" style={{ marginBottom: 0 }}>Allocations familiales</label>
                      </div>
                    </div>

                    <div className="form-divider">Contact d'Urgence</div>
                    <div className="form-group">
                      <label>Nom du contact</label>
                      <input type="text" defaultValue={selectedEmployee?.emergencyContact.name} placeholder="Prénom Nom" />
                    </div>
                    <div className="form-group">
                      <label>Téléphone d'urgence</label>
                      <div className="input-with-icon">
                        <AlertCircle size={14} />
                        <input type="tel" defaultValue={selectedEmployee?.emergencyContact.phone} placeholder="Numéro de mobile" />
                      </div>
                    </div>
                  </div>
                )}

                {activeDrawerTab === 'documents' && (
                  <div className="ge-v7-form-section">
                    <div className="doc-list">
                      {[
                        { type: 'carte_identite', name: 'Carte d\'identité / Passeport', status: 'verified' },
                        { type: 'certificat_avs', name: 'Certificat AVS', status: 'verified' },
                        { type: 'permis_travail', name: 'Permis de travail', status: 'verified' },
                        { type: 'diplomes', name: 'Diplômes & Certifications', status: 'missing' },
                        { type: 'casier_judiciaire', name: 'Casier judiciaire', status: 'missing' },
                        { type: 'certificat_medical', name: 'Certificat médical', status: 'expired' }
                      ].map(doc => (
                        <div key={doc.type} className={`doc-item ${doc.status}`}>
                          <div className="doc-info">
                            <FileText size={16} />
                            <span>{doc.name}</span>
                          </div>
                          <div className="doc-actions">
                            <button
                              className={`doc-btn-upload ${employeeDocs[doc.type]?.uploaded ? 'done' : ''}`}
                              onClick={() => uploadEmployeeDoc(doc.type, doc.name)}
                              title={employeeDocs[doc.type]?.uploaded ? 'Remplacer le document' : 'Téléverser'}
                            >
                              {employeeDocs[doc.type]?.uploaded ? <CheckCircle size={12} /> : <Plus size={12} />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="cf-btn cf-btn-secondary cf-btn-full" style={{ width: '100%', marginTop: '1.5rem' }}>
                      <Download size={14} /> Télécharger dossier complet
                    </button>
                  </div>
                )}
              </div>

              <div className="ge-v7-drawer-footer">
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowDrawer(false)}>Annuler</button>
                <button className="cf-btn cf-btn-primary" onClick={handleSaveEmployee}><Save size={16} /> Enregistrer le dossier</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* AI Scan Modal */}
      <AnimatePresence>
        {showAIScan && (
          <motion.div className="ge-v7-ai-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="ge-v7-ai-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="ai-modal-header">
                <div className="ai-title"><Sparkles size={20} className="ai-glow"/> <h3>AI Document Extractor</h3></div>
                <button className="ai-close" onClick={() => setShowAIScan(false)}><X size={18}/></button>
              </div>
              
              <div className="ai-modal-body">
                {!isExtracting ? (
                  <div className="ai-upload-zone" onClick={simulateAIExtraction}>
                    <div className="ai-upload-icon"><Upload size={40}/></div>
                    <h4>Déposer un document officiel</h4>
                    <p>Carte d'identité, Passeport, Permis de conduire ou Diplôme. L'AI extraira automatiquement les informations civiles et professionnelles.</p>
                    <button className="cf-btn cf-btn-primary mt-16">Choisir un fichier</button>
                  </div>
                ) : (
                  <div className="ai-processing-zone">
                    <div className="ai-scanner">
                      <div className="scanner-line"></div>
                      <FileSearch size={64} className="ai-doc-icon"/>
                    </div>
                    <h4>Analyse AI en cours...</h4>
                    <p>Nous extrayons les données biométriques et professionnelles...</p>
                    <div className="ai-loading-bar"><motion.div className="ai-progress" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 3 }}/></div>
                  </div>
                )}
              </div>
              
              <div className="ai-modal-footer">
                 <p className="ai-disclaimer">Propulsé par SA24CARE AI Vision • Conformité RGPD & LPD</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div className="ge-toast" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}>
            <CheckCircle size={14} /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="" showBack>
      {content}
    </Layout>
  );
};

export default GestionEmployes;
