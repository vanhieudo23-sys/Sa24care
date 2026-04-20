import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { 
  User, FileText, Pill, Activity, History, Eye, 
  Edit3, Calendar, Phone, MapPin, Mail, Plus, X, Download,
  Stethoscope, CreditCard, Clock, CheckCircle, AlertTriangle
} from 'lucide-react';
import { getPatientById, addObservation } from '../services/patientService';
import PatientFilePreview from '../components/PatientFilePreview';
import { format } from 'date-fns';
import './PatientDetails.css';

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('admin');
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [showObsModal, setShowObsModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [newObsContent, setNewObsContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) fetchPatientDetails(id);
  }, [id]);

  const fetchPatientDetails = async (patientId: string) => {
    try {
      const data = await getPatientById(patientId);
      setPatient(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddObs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObsContent.trim() || !id) return;
    setSubmitting(true);
    try {
      await addObservation(id, newObsContent);
      setNewObsContent('');
      setShowObsModal(false);
      fetchPatientDetails(id); 
    } catch (error) {
      alert('Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Layout title="Chargement..."><div className="p-loading-v2">Dossier en cours d'ouverture...</div></Layout>;
  if (!patient) return <Layout title="Erreur"><div className="p-error-v2">Patient introuvable.</div></Layout>;

  return (
    <Layout title="">
      <div className="patient-details-v2 animate-fade-in">
        
        <div className="pd-header-v2 glass">
          <div className="pd-profile">
            <div className="pd-avatar-box">
              <div className="pd-avatar">{patient.firstName?.charAt(0)}{patient.lastName?.charAt(0)}</div>
              <div className="pd-status-dot active"></div>
            </div>
            <div className="pd-info">
              <h1>{patient.firstName} {patient.lastName}</h1>
              <div className="pd-badges">
                <span className="pd-badge"><Calendar size={14} /> {format(new Date(patient.dob), 'dd.MM.yyyy')}</span>
                <span className="pd-badge"><ShieldCheck size={14} /> {patient.insuranceNumber || 'AVS non défini'}</span>
                <span className="pd-badge-status active">Dossier Actif</span>
              </div>
            </div>
          </div>
          <div className="pd-actions-v2">
            <button className="pd-btn-secondary" onClick={() => setShowExportModal(true)}><Download size={18} /> Export PDF</button>
            <button className="pd-btn-secondary"><Edit3 size={18} /> Modifier</button>
            <button className="pd-btn-primary" onClick={() => setShowObsModal(true)}><Plus size={18} /> Nouvelle Observation</button>
          </div>
        </div>

        <div className="pd-nav-v2 glass">
          <TabBtn id="admin" label="Administratif" icon={FileText} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="soins" label="Planification OPAS" icon={Stethoscope} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="facturation" label="Facturation" icon={CreditCard} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="meds" label="Médicaments" icon={Pill} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="obs" label="Observations" icon={Eye} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="vitals" label="Signes Vitaux" icon={Activity} active={activeTab} setActive={setActiveTab} />
        </div>

        <div className="pd-content-v2">
          {activeTab === 'admin' && (
            <div className="pd-admin-view animate-fade-in">
              <div className="pd-grid-v2">
                <div className="pd-section-v2 glass">
                  <div className="ps-header"><h3><MapPin size={18} /> Coordonnées</h3></div>
                  <div className="ps-body">
                    <div className="ps-item"><span>Adresse complète</span><strong>{patient.address}</strong></div>
                    <div className="ps-item"><span>Téléphone</span><strong>{patient.phone || 'Non renseigné'}</strong></div>
                    <div className="ps-item"><span>Email</span><strong>{patient.email || 'Non renseigné'}</strong></div>
                  </div>
                </div>
                <div className="pd-section-v2 glass">
                  <div className="ps-header"><h3><ShieldCheck size={18} /> Assurances & Tiers Payant</h3></div>
                  <div className="ps-body">
                    <div className="ps-item"><span>Assurance Maladie</span><strong>{patient.insuranceName || 'LAMal Standard'}</strong></div>
                    <div className="ps-item"><span>N° Assuré</span><strong>{patient.insuranceNumber || '—'}</strong></div>
                    <div className="ps-item"><span>Médecin traitant</span><strong>Dr. Dupont (Exemple)</strong></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'soins' && (
            <div className="pd-soins-view animate-fade-in">
              <div className="pd-section-v2 glass">
                 <div className="ps-header">
                    <h3><Stethoscope size={18} /> Mandat OPAS en cours</h3>
                    <button className="primary-btn-sm" onClick={() => navigate('/opas')}>Accéder à la planification</button>
                 </div>
                 <div className="ps-body-full">
                    <div className="opas-summary-v2">
                       <div className="os-item"><span>Statut</span><strong className="text-green">VALIDE</strong></div>
                       <div className="os-item"><span>Période</span><strong>20.04.2026 — 20.10.2026</strong></div>
                       <div className="os-item"><span>Minutes/semaine</span><strong>420 min</strong></div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'facturation' && (
            <div className="pd-facturation-view animate-fade-in">
              <div className="pd-section-v2 glass">
                 <div className="ps-header"><h3><CreditCard size={18} /> Historique Facturation</h3></div>
                 <div className="ps-body-full">
                    <table className="pd-table-v2">
                       <thead><tr><th>Date</th><th>Référence</th><th>Montant</th><th>Statut</th></tr></thead>
                       <tbody>
                          <tr><td>01.04.2026</td><td>FAC-2026-004</td><td>1'240.00 CHF</td><td><span className="pill-paid">Payé</span></td></tr>
                          <tr><td>01.03.2026</td><td>FAC-2026-003</td><td>980.50 CHF</td><td><span className="pill-paid">Payé</span></td></tr>
                       </tbody>
                    </table>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'obs' && (
            <div className="pd-obs-view animate-fade-in">
               <div className="obs-timeline-v2">
                  {(patient.observations || []).map((o: any) => (
                    <div key={o.id} className="obs-entry-v2 glass">
                       <div className="oe-header">
                          <div className="oe-author"><strong>{o.author}</strong> — Infirmier</div>
                          <div className="oe-date"><Clock size={14} /> {format(new Date(o.date), 'dd MMM yyyy • HH:mm')}</div>
                       </div>
                       <p>{o.content}</p>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>

      {showObsModal && (
        <div className="modal-overlay-v2">
          <div className="modal-content-v2 glass animate-slide-up">
            <div className="modal-header-v2">
              <h3>Nouvelle Observation Clinique</h3>
              <button onClick={() => setShowObsModal(false)}><X size={20} /></button>
            </div>
            <textarea 
              className="pd-textarea"
              placeholder="Rédigez votre observation..."
              value={newObsContent}
              onChange={(e) => setNewObsContent(e.target.value)}
            />
            <div className="modal-footer-v2">
              <button className="secondary-btn" onClick={() => setShowObsModal(false)}>Annuler</button>
              <button className="primary-btn" onClick={handleAddObs} disabled={submitting}>Enregistrer l'entrée</button>
            </div>
          </div>
        </div>
      )}
      
      {showExportModal && <PatientFilePreview onClose={() => setShowExportModal(false)} patient={patient} />}
    </Layout>
  );
};

const TabBtn = ({ id, label, icon: Icon, active, setActive }: any) => (
  <button className={`pd-tab-v2 ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}>
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

const ShieldCheck = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
);

export default PatientDetails;
