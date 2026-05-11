import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { 
  User, Pill, Activity, History, 
  Edit3, Calendar, Phone, MapPin, Mail, Plus, X, Download,
  CreditCard, Clock, CheckCircle, AlertTriangle, AlertCircle,
  BarChart3, ShieldCheck,
  ChevronRight, Info, BookOpen, Stethoscope as StethIcon,
  MessageSquare, Sparkles, Files, ClipboardList,
  Heart, Thermometer, Droplets, Scale,
  Zap, RefreshCw, Camera, Upload, Trash2,
  Mic, Paperclip, Send, FileText, ExternalLink, File, Image, Save,
  PhoneCall, Brain, Package, UserCheck, Archive
} from 'lucide-react';
import { 
  getPatientById, deletePatient, updatePatient,
  getPatientObservations, createObservation,
  getPatientVitals, createVitals,
  getPatientMedications, createMedication, updateMedication, deleteMedication
} from '../services';
import * as nursingDiagService from '../services/nursingDiagnosticService';
import type { PatientNursingDiagnostic } from '../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { communicationService } from '../services/communicationService';
import { PATIENTS } from '../data/patients';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';
import './PatientDetails.css';

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('info');
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [vitalsInputs, setVitalsInputs] = useState({ 
    ta: '', pouls: '', temp: '', glyc: '', 
    douleur: '', poids: '', selles: '', urines: '', spo2: '' 
  });
  
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editSection, setEditSection] = useState('');
  const [accessAlert, setAccessAlert] = useState('');
  const [clinicalRemark, setClinicalRemark] = useState('');
  const [patientDiagnostics, setPatientDiagnostics] = useState<PatientNursingDiagnostic[]>([]);
  
  const [billingOption, setBillingOption] = useState<'patient' | 'other' | 'courrier' | 'email'>('patient');
  const [billingDetails, setBillingDetails] = useState({ name: '', address: '', phone: '', email: '' });
  const [emergencyContact, setEmergencyContact] = useState({ name: '', relation: '', phone: '', phone2: '', email: '' });
  const [medicalNetwork, setMedicalNetwork] = useState({
    medecinTraitant: { name: '', phone: '', address: '' },
    medecinPsy: { name: '', phone: '', address: '' },
    pharmacie: { name: '', phone: '', address: '' },
    other: { label: '', name: '', phone: '' },
  });
  
  const [vitalsHistory, setVitalsHistory] = useState<any[]>([]);
  const [obsHistory, setObsHistory] = useState<any[]>([]);
  const [medsList, setMedsList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const [newObsText, setNewObsText] = useState('');
  const [obsType, setObsType] = useState('Médical');
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [extractingMed, setExtractingMed] = useState(false);
  const [extractedMeds, setExtractedMeds] = useState<any[]>([]);
  const [extractSource, setExtractSource] = useState<'pdf' | 'photo' | 'text' | null>(null);
  const [eolNotes, setEolNotes] = useState('');
  const [accessNote, setAccessNote] = useState('');
  const [aiReportNotes, setAiReportNotes] = useState('');
  const [clinicalHistory, setClinicalHistory] = useState('');

  const [eolDocuments, setEolDocuments] = useState<{id: string; name: string; type: string; date: string; dataUrl?: string}[]>([]);
  const [directiveAnticipee, setDirectiveAnticipee] = useState({
    representantNom: '',
    representantRelation: '',
    representantPhone: '',
    representantEmail: '',
    medecinTraitantNom: '',
    medecinTraitantPhone: '',
    objectifTherapeutique: '' as '' | 'maintien' | 'soulagement',
    instructionsSymptomes: '',
    donOrganes: '' as '' | 'oui' | 'non',
    valeursPersonnelles: '',
    lieuSignature: '',
    dateSignature: '',
  });

  const tabs = [
    { id: 'info', label: 'Info & Réseau', icon: Info },
    { id: 'dossier', label: 'Dossier Clinique', icon: BookOpen },
    { id: 'vitaux', label: 'Signes vitaux', icon: Activity },
    { id: 'obs', label: 'Observations', icon: MessageSquare },
    { id: 'meds', label: 'Médicaments', icon: Pill },
    { id: 'assurances', label: 'Assurances', icon: ShieldCheck },
    { id: 'smart-report', label: 'Smart Report IA', icon: Sparkles },
    { id: 'findevie', label: 'Disposition fin de vie', icon: Heart },
    { id: 'chronologie', label: 'Chronologie', icon: Clock },
  ];

  useEffect(() => {
    if (id) fetchPatientDetails(id);
  }, [id]);

  const fetchPatientDetails = async (patientId: string) => {
    setLoading(true);
    try {
      const found = await getPatientById(patientId);
      if (found) {
        setPatient({
          ...found,
          firstName: found.firstName || found.name?.split(' ')[0] || '-',
          lastName: found.lastName || found.name?.split(' ').slice(1).join(' ') || '-',
          dob: found.dob || '',
          gender: found.gender || 'Autre',
          address: found.address || '-',
          city: found.city || '-',
          zipCode: found.zipCode || '-',
          zone: found.zone || found.geographicZone || '-',
          email: found.email || '-',
          status: found.status || 'Actif',
          avs: found.avsNumber || '-',
          notes: found.notes || '',
          assurance: {
            nom: found.insuranceName || '',
            numero: found.insuranceNumber || '',
            type: found.insuranceType || 'LAMal',
            rcc: found.rcc || '',
            validite: found.insuranceValidite || ''
          },
          medecin: found.familyDoctor || found.physicianName || '',
        });
        setAccessNote(found.buildingAccess || '');
        if (found.emergencyContact) {
          try { 
            const parsed = typeof found.emergencyContact === 'string' ? JSON.parse(found.emergencyContact) : found.emergencyContact;
            setEmergencyContact(prev => ({ ...prev, ...parsed })); 
          } catch (e) { console.error('Parse emergencyContact error', e); }
        }
        if (found.medicalNetwork) {
          try { 
            const parsed = typeof found.medicalNetwork === 'string' ? JSON.parse(found.medicalNetwork) : found.medicalNetwork;
            setMedicalNetwork(prev => ({ ...prev, ...parsed })); 
          } catch (e) { console.error('Parse medicalNetwork error', e); }
        }
        if (found.billingOption) {
          setBillingOption(found.billingOption as any);
        }
        if (found.billingDetails) {
          try { 
            const parsed = typeof found.billingDetails === 'string' ? JSON.parse(found.billingDetails) : found.billingDetails;
            setBillingDetails(prev => ({ ...prev, ...parsed })); 
          } catch (e) { console.error('Parse billingDetails error', e); }
        }
        setEolNotes(found.endOfLifeNotes || '');
        if (found.eolDocuments) {
          try { setEolDocuments(typeof found.eolDocuments === 'string' ? JSON.parse(found.eolDocuments) : found.eolDocuments); } catch(e) {}
        }
        if (found.directiveAnticipee) {
          try { 
            const da = typeof found.directiveAnticipee === 'string' ? JSON.parse(found.directiveAnticipee) : found.directiveAnticipee;
            setDirectiveAnticipee(prev => ({ ...prev, ...da })); 
          } catch(e) {}
        }
        setAiReportNotes(found.aiReportNotes || '');
        setClinicalHistory(found.clinicalHistory || '');
      }
    } catch (error: any) {
      console.error('Erreur fetch patient:', error);
      // Fallback: cherche dans les données statiques si l'API échoue
      const staticPatient = PATIENTS.find(p => p.id === patientId);
      if (staticPatient) {
        setPatient({
          name: staticPatient.name,
          firstName: staticPatient.name.split(' ')[0],
          lastName: staticPatient.name.split(' ').slice(1).join(' ') || staticPatient.name,
          dob: staticPatient.dob || '',
          gender: staticPatient.gender === 'homme' ? 'H' : staticPatient.gender === 'femme' ? 'F' : 'Autre',
          address: staticPatient.address || '-',
          city: staticPatient.city || '-',
          zipCode: '-',
          zone: staticPatient.zone || '-',
          email: staticPatient.email || '-',
          status: staticPatient.status === 'active' ? 'Actif' : 'Inactif',
          avs: staticPatient.avs || '-',
          notes: staticPatient.notes || '',
          assurance: { nom: '', numero: '', type: 'LAMal', rcc: '', validite: '' },
          medecin: '',
        });
        setAccessNote('');
      }
    } finally {
      setLoading(false);
    }

    try {
      const obs = await getPatientObservations(patientId);
      setObsHistory(obs.map((o: any) => ({
        id: o.id,
        date: format(new Date(o.date), 'dd.MM.yyyy HH:mm'),
        author: o.author,
        text: o.content,
        type: 'Médical',
        color: 'blue'
      })));
    } catch (e) {}

    try {
      const vits = await getPatientVitals(patientId);
      const grouped: any = {};
      vits.forEach((v: any) => {
        const d = format(new Date(v.date), 'yyyy-MM-dd HH:mm');
        if (!grouped[d]) grouped[d] = { date: d, timestamp: new Date(v.date).getTime() };
        grouped[d][v.type.toLowerCase()] = v.value;
      });
      setVitalsHistory(Object.values(grouped).sort((a: any, b: any) => b.timestamp - a.timestamp) as any[]);
    } catch (e) {}

    try {
      const meds = await getPatientMedications(patientId);
      setMedsList(meds.map((m: any) => ({
        id: m.id,
        nom: m.name,
        dosage: m.dosage,
        forme: 'cp',
        remarques: m.notes,
        status: 'Actif',
        m: m.dosage.split('-')[0] || '0',
        mi: m.dosage.split('-')[1] || '0',
        s: m.dosage.split('-')[2] || '0',
        n: m.dosage.split('-')[3] || '0'
      })));
    } catch (e) {}
  };

  const handleSaveVitals = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const readings = [];
      if (vitalsInputs.ta) readings.push({ type: 'TA', value: vitalsInputs.ta });
      if (vitalsInputs.pouls) readings.push({ type: 'POULS', value: vitalsInputs.pouls });
      if (vitalsInputs.temp) readings.push({ type: 'TEMP', value: vitalsInputs.temp });
      if (vitalsInputs.glyc) readings.push({ type: 'GLYC', value: vitalsInputs.glyc });
      if (vitalsInputs.douleur) readings.push({ type: 'DOULEUR', value: vitalsInputs.douleur });
      if (vitalsInputs.poids) readings.push({ type: 'POIDS', value: vitalsInputs.poids });
      if (vitalsInputs.selles) readings.push({ type: 'SELLES', value: vitalsInputs.selles });
      if (vitalsInputs.urines) readings.push({ type: 'URINES', value: vitalsInputs.urines });
      if (vitalsInputs.spo2) readings.push({ type: 'SPO2', value: vitalsInputs.spo2 });

      if (readings.length > 0) {
        await createVitals(id, readings);
        await fetchPatientDetails(id);
        setVitalsInputs({ 
          ta: '', pouls: '', temp: '', glyc: '', 
          douleur: '', poids: '', selles: '', urines: '', spo2: '' 
        });
        alert('Données cliniques enregistrées.');
      }
    } catch (e) {
      alert('Erreur lors de l\'enregistrement.');
    } finally {
      setLoading(false);
    }
  };

  const saveInline = async () => {
    if (!patient || !id) return;
    setLoading(true);
    try {
      if (editingField && editingField.startsWith('med-')) {
        const medIdStr = editingField.split('-')[1];
        const med = medsList.find(m => m.id.toString() === medIdStr);
        if (med) {
          const dosage = `${med.m || '0'}-${med.mi || '0'}-${med.s || '0'}-${med.n || '0'}`;
          if (med.id.toString().length > 10) {
            await createMedication(id, { name: med.nom, dosage, notes: med.remarques });
          } else {
            await updateMedication(id, med.id.toString(), { name: med.nom, dosage, notes: med.remarques });
          }
        }
      } else {
        const payload = {
          firstName: patient.firstName,
          lastName: patient.lastName,
          email: patient.email,
          phone: patient.phone,
          address: patient.address,
          city: patient.city,
          zipCode: patient.zipCode,
          dob: patient.dob,
          gender: patient.gender,
          avsNumber: patient.avs,
          insuranceName: patient.assurance?.nom,
          insuranceNumber: patient.assurance?.numero,
          insuranceType: patient.assurance?.type,
          rcc: patient.assurance?.rcc,
          insuranceValidite: patient.assurance?.validite,
          familyDoctor: patient.medecin,
          status: patient.status,
          notes: patient.notes,
          buildingAccess: accessNote,
          zone: patient.zone,
          emergencyContact,
          medicalNetwork,
          billingOption,
          billingDetails,
          endOfLifeNotes: eolNotes,
          eolDocuments: JSON.stringify(eolDocuments),
          directiveAnticipee: JSON.stringify(directiveAnticipee),
          aiReportNotes: aiReportNotes,
          clinicalHistory: clinicalHistory,
        };
        await updatePatient(id, payload);
      }
      setEditingField(null);
      setEditSection('');
      await fetchPatientDetails(id);
      alert('Modification enregistrée avec succès.');
    } catch (e) {
      console.error('Save error:', e);
      alert('Erreur lors de l\'enregistrement.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (section: string) => {
    setEditSection(section);
    if (section === 'Assurance' || section === 'Scan Carte') {
      setEditingField(section.toLowerCase().replace(/\s/g, '-'));
    } else if (section === 'Dossier Complet') {
      setEditingField('identité');
    }
  };

  const handleDelete = async () => {
    if (!patient) return;
    if (!window.confirm(`Voulez-vous vraiment supprimer le dossier de ${patient.firstName} ${patient.lastName} ?`)) return;
    try {
      await deletePatient(patient.id);
      navigate('/patients');
    } catch (e) {
      alert('Erreur lors de la suppression.');
    }
  };

  const handleSendGeneralInfo = () => alert('Envoi des infos générales...');
  const handleSendClinicalInfo = () => alert('Envoi des infos cliniques...');

  /* --- Sub-renders --- */
  const renderInfo = () => (
    <div className="pp-tab-content animate-fade-in">
      <div className="pp-grid-v7">
        {/* Colonne Gauche: Identité & Coordonnées */}
        <div className="pp-col-v7">
          <div className="pp-card-v7 mb-16">
            <div className="card-header-v7">
              <div className="ch-title"><User size={18}/> <h3>Identité & Etat Civil</h3></div>
              {editingField === 'identité' ? (
                <div className="flex gap-8">
                  <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                  <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                </div>
              ) : (
                <button className="icon-btn-v7" onClick={() => handleEdit('Dossier Complet')}><Edit3 size={14}/></button>
              )}
            </div>
            <div className="card-body-v7 compact">
              {editingField === 'identité' ? (
                <div className="edit-form-v7">
                  <div className="input-group">
                    <label>Nom</label>
                    <input className="cf-input-v7" value={patient.lastName} onChange={e => setPatient((prev: any) => ({...prev, lastName: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Prénom</label>
                    <input className="cf-input-v7" value={patient.firstName} onChange={e => setPatient((prev: any) => ({...prev, firstName: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Date de naissance</label>
                    <input className="cf-input-v7" type="date" value={patient.dob} onChange={e => setPatient((prev: any) => ({...prev, dob: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Sexe</label>
                    <select className="cf-input-v7" value={patient.gender} onChange={e => setPatient((prev: any) => ({...prev, gender: e.target.value}))}>
                      <option>Femme</option>
                      <option>Homme</option>
                      <option>Autre</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>AVS</label>
                    <input className="cf-input-v7" value={patient.avs} onChange={e => setPatient((prev: any) => ({...prev, avs: e.target.value}))} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="data-row"><span>Sexe</span><strong>{patient.gender}</strong></div>
                  <div className="data-row"><span>AVS</span><strong>{patient.avs || '-'}</strong></div>
                  <div className="data-row"><span>Date de naissance</span><strong>{patient.dob ? format(new Date(patient.dob), 'dd.MM.yyyy') : '-'}</strong></div>
                  <div className="data-row"><span>Nationalité</span><strong>{patient.nationality || '-'}</strong></div>
                  <div className="data-row"><span>Etat civil</span><strong>{patient.civilStatus || '-'}</strong></div>
                  <div className="data-row"><span>Langue</span><strong>{patient.language || 'Français'}</strong></div>
                </>
              )}
            </div>
          </div>

          <div className="pp-card-v7">
            <div className="card-header-v7">
              <div className="ch-title"><Phone size={18}/> <h3>Coordonnées & Accès</h3></div>
              {editingField === 'coordonnees' ? (
                <div className="flex gap-8">
                  <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                  <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                </div>
              ) : (
                <button className="icon-btn-v7" onClick={() => setEditingField('coordonnees')}><Edit3 size={14}/></button>
              )}
            </div>
            <div className="card-body-v7 compact">
              {editingField === 'coordonnees' ? (
                <div className="edit-form-v7">
                  <div className="input-group">
                    <label>Téléphone</label>
                    <input className="cf-input-v7" value={patient.phone} onChange={e => setPatient((prev: any) => ({...prev, phone: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input className="cf-input-v7" value={patient.email} onChange={e => setPatient((prev: any) => ({...prev, email: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Adresse</label>
                    <input className="cf-input-v7" value={patient.address} onChange={e => setPatient((prev: any) => ({...prev, address: e.target.value}))} />
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="input-group">
                      <label>NPA</label>
                      <input className="cf-input-v7" value={patient.zipCode} onChange={e => setPatient((prev: any) => ({...prev, zipCode: e.target.value}))} />
                    </div>
                    <div className="input-group">
                      <label>Ville</label>
                      <input className="cf-input-v7" value={patient.city} onChange={e => setPatient((prev: any) => ({...prev, city: e.target.value}))} />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="data-row"><span>Téléphone</span><strong>{patient.phone}</strong></div>
                  <div className="data-row"><span>Email</span><strong>{patient.email}</strong></div>
                  <div className="data-row"><span>Adresse</span><strong>{patient.address}</strong></div>
                  <div className="data-row"><span>Ville / NPA</span><strong>{patient.city} {patient.zipCode}</strong></div>
                  <div className="data-row"><span>Zone géo</span><strong>{patient.zone}</strong></div>
                </>
              )}
              
              <div className="access-note-section mt-12 p-12 bg-slate-50 rounded-12 border-l-4 border-amber-400">
                <div className="flex items-center gap-8 mb-4 text-amber-700 font-bold text-xs uppercase tracking-wider">
                  <MapPin size={14}/> Note d'accès
                </div>
                {editingField === 'access' ? (
                  <div className="edit-block-v7">
                    <textarea 
                      className="cf-input-v7 w-full text-sm" 
                      value={accessNote} 
                      onChange={(e) => setAccessNote(e.target.value)}
                      rows={3}
                    />
                    <div className="flex gap-8 mt-8">
                      <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                      <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 italic leading-relaxed" onClick={() => setEditingField('access')}>
                    {accessNote || "Cliquer pour ajouter une note d'accès (code, étage...)"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Colonne Droite: Réseau & Urgence */}
        <div className="pp-col-v7">
          <div className="pp-card-v7 mb-16">
            <div className="card-header-v7">
              <div className="ch-title"><AlertTriangle size={18} className="text-amber-500"/> <h3>Contact d'Urgence</h3></div>
              {editingField === 'urgence' ? (
                <div className="flex gap-8">
                  <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                  <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                </div>
              ) : (
                <button className="icon-btn-v7" onClick={() => setEditingField('urgence')}><Edit3 size={14}/></button>
              )}
            </div>
            <div className="card-body-v7 compact">
              {editingField === 'urgence' ? (
                <div className="edit-form-v7">
                  <div className="input-group">
                    <label>Nom Complet</label>
                    <input className="cf-input-v7" value={emergencyContact.name} onChange={e => setEmergencyContact(prev => ({...prev, name: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Lien de parenté</label>
                    <input className="cf-input-v7" value={emergencyContact.relation} onChange={e => setEmergencyContact(prev => ({...prev, relation: e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Téléphone 1</label>
                    <input className="cf-input-v7" value={emergencyContact.phone} onChange={e => setEmergencyContact(prev => ({...prev, phone: e.target.value}))} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="data-row"><span>Nom</span><strong>{emergencyContact.name || '-'}</strong></div>
                  <div className="data-row"><span>Lien</span><strong>{emergencyContact.relation || '-'}</strong></div>
                  <div className="data-row"><span>Tél 1</span><strong>{emergencyContact.phone || '-'}</strong></div>
                  <div className="data-row"><span>Tél 2</span><strong>{emergencyContact.phone2 || '-'}</strong></div>
                </>
              )}
            </div>
          </div>

          <div className="pp-card-v7">
            <div className="card-header-v7">
              <div className="ch-title"><StethIcon size={18}/> <h3>Réseau Médical</h3></div>
              {editingField === 'reseau' ? (
                <div className="flex gap-8">
                  <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                  <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                </div>
              ) : (
                <button className="icon-btn-v7" onClick={() => setEditingField('reseau')}><Edit3 size={14}/></button>
              )}
            </div>
            <div className="card-body-v7 compact">
              {editingField === 'reseau' ? (
                <div className="edit-form-v7">
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-8">Médecin traitant</h4>
                  <input className="cf-input-v7 mb-8" placeholder="Nom" value={medicalNetwork.medecinTraitant.name} onChange={e => setMedicalNetwork(prev => ({...prev, medecinTraitant: {...prev.medecinTraitant, name: e.target.value}}))} />
                  <input className="cf-input-v7 mb-12" placeholder="Téléphone" value={medicalNetwork.medecinTraitant.phone} onChange={e => setMedicalNetwork(prev => ({...prev, medecinTraitant: {...prev.medecinTraitant, phone: e.target.value}}))} />
                  
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-8">Pharmacie</h4>
                  <input className="cf-input-v7 mb-8" placeholder="Nom" value={medicalNetwork.pharmacie.name} onChange={e => setMedicalNetwork(prev => ({...prev, pharmacie: {...prev.pharmacie, name: e.target.value}}))} />
                  <input className="cf-input-v7" placeholder="Téléphone" value={medicalNetwork.pharmacie.phone} onChange={e => setMedicalNetwork(prev => ({...prev, pharmacie: {...prev.pharmacie, phone: e.target.value}}))} />
                </div>
              ) : (
                <div className="network-summary">
                  <div className="net-item">
                    <div className="net-label">Médecin traitant</div>
                    <div className="net-val">{medicalNetwork.medecinTraitant.name || '-'}</div>
                    <div className="net-sub">{medicalNetwork.medecinTraitant.phone}</div>
                  </div>
                  <div className="net-item">
                    <div className="net-label">Pharmacie</div>
                    <div className="net-val">{medicalNetwork.pharmacie.name || '-'}</div>
                    <div className="net-sub">{medicalNetwork.pharmacie.phone}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Contact Financier & Facturation */}
      <div className="pp-card-v7 mt-16">
        <div className="card-header-v7">
          <div className="ch-title"><CreditCard size={18}/> <h3>Contact Financier & Facturation</h3></div>
          {editingField === 'billing' ? (
            <div className="flex gap-8">
              <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
              <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
            </div>
          ) : (
            <button className="icon-btn-v7" onClick={() => setEditingField('billing')}><Edit3 size={14}/></button>
          )}
        </div>
        <div className="card-body-v7">
          {editingField === 'billing' ? (
            <div className="edit-form-v7 grid grid-cols-3 gap-16">
              <div className="input-group">
                <label>Option d'envoi</label>
                <select className="cf-input-v7" value={billingOption} onChange={e => setBillingOption(e.target.value as any)}>
                  <option value="patient">Au patient</option>
                  <option value="other">Au représentant</option>
                </select>
              </div>
              <div className="input-group">
                <label>Nom facturation</label>
                <input className="cf-input-v7" value={billingDetails.name} onChange={e => setBillingDetails(prev => ({...prev, name: e.target.value}))} disabled={billingOption === 'patient'} />
              </div>
              <div className="input-group">
                <label>Adresse facturation</label>
                <input className="cf-input-v7" value={billingDetails.address} onChange={e => setBillingDetails(prev => ({...prev, address: e.target.value}))} disabled={billingOption === 'patient'} />
              </div>
            </div>
          ) : (
            <div className="flex gap-24 items-start">
              <div className="billing-option-pills">
                <button className={`pill-v7 ${billingOption === 'patient' ? 'active' : ''}`} onClick={() => setBillingOption('patient')}>Patient</button>
                <button className={`pill-v7 ${billingOption === 'other' ? 'active' : ''}`} onClick={() => setBillingOption('other')}>Représentant</button>
              </div>
              <div className="billing-data flex-1 grid grid-cols-2 gap-16">
                <div className="data-row"><span>Nom facturation</span><strong>{billingOption === 'patient' ? `${patient.lastName} ${patient.firstName}` : billingDetails.name}</strong></div>
                <div className="data-row"><span>Adresse</span><strong>{billingOption === 'patient' ? patient.address : billingDetails.address}</strong></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDossier = () => (
    <div className="pp-tab-content animate-fade-in">
       <div className="pp-card-v7 mb-16">
          <div className="card-header-v7">
            <div className="ch-title"><BookOpen size={18}/> <h3>Dossier Clinique & Diagnostics (Extraits)</h3></div>
          </div>
          <div className="card-body-v7">
             <div className="diag-list-v7">
                {patient.diagnostics?.map((d: string, i: number) => (
                  <div key={i} className="diag-item-v7"><ShieldCheck size={14}/> {d}</div>
                ))}
             </div>
          </div>
       </div>

       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><FileText size={18} className="text-blue-500"/> <h3>Diagnostics & Antécédents Personnalisés</h3></div>
            <button className="btn-v7 primary sm" onClick={saveInline}><Save size={14}/> Enregistrer</button>
          </div>
          <div className="card-body-v7">
             <p className="text-xs text-slate-400 mb-12">
               Complétez ou collez ici les diagnostics et antécédents médicaux qui n'ont pas été extraits automatiquement du dossier.
             </p>
             <textarea 
               className="cf-input-v7 w-full" 
               placeholder="Saisissez ici les antécédents médicaux, chirurgicaux, allergies ou diagnostics complémentaires..."
               value={clinicalHistory}
               onChange={e => setClinicalHistory(e.target.value)}
               rows={10}
             />
          </div>
       </div>
    </div>
  );

  const renderVitaux = () => {
    const chartData = [...vitalsHistory]
      .sort((a, b) => a.timestamp - b.timestamp)
      .map(v => ({
        ...v,
        displayDate: format(new Date(v.timestamp), 'dd/MM'),
        sys: v.ta ? parseInt(v.ta.split('/')[0]) : null,
        dia: v.ta ? parseInt(v.ta.split('/')[1]) : null,
        p: v.pouls ? parseInt(v.pouls) : null,
        t: v.temp ? parseFloat(v.temp) : null,
        g: v.glyc ? parseFloat(v.glyc) : null,
        w: v.poids ? parseFloat(v.poids) : null,
        s: v.spo2 ? parseInt(v.spo2) : null,
        d: v.douleur ? parseInt(v.douleur) : null,
      }));

    return (
      <div className="pp-tab-content animate-fade-in">
        {/* Section Saisie */}
        <div className="pp-card-v7 mb-24">
          <div className="card-header-v7">
            <div className="ch-title"><Activity size={18} className="text-blue-600"/> <h3>Nouvelle Prise de Mesures</h3></div>
            <button className="btn-v7 primary sm" onClick={handleSaveVitals}><Plus size={14}/> Enregistrer</button>
          </div>
          <div className="card-body-v7">
            <div className="vitals-entry-grid">
              <div className="entry-item">
                <label><Zap size={14}/> TA (sys/dia)</label>
                <input type="text" placeholder="120/80" value={vitalsInputs.ta} onChange={e => setVitalsInputs({...vitalsInputs, ta: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Heart size={14}/> Pouls (bpm)</label>
                <input type="text" placeholder="72" value={vitalsInputs.pouls} onChange={e => setVitalsInputs({...vitalsInputs, pouls: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Thermometer size={14}/> Temp (°C)</label>
                <input type="text" placeholder="36.6" value={vitalsInputs.temp} onChange={e => setVitalsInputs({...vitalsInputs, temp: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Droplets size={14}/> Glycémie</label>
                <input type="text" placeholder="5.2" value={vitalsInputs.glyc} onChange={e => setVitalsInputs({...vitalsInputs, glyc: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Activity size={14}/> Saturation (SpO2)</label>
                <input type="text" placeholder="98" value={vitalsInputs.spo2} onChange={e => setVitalsInputs({...vitalsInputs, spo2: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Scale size={14}/> Poids (kg)</label>
                <input type="text" placeholder="75" value={vitalsInputs.poids} onChange={e => setVitalsInputs({...vitalsInputs, poids: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><AlertCircle size={14}/> Douleur (0-10)</label>
                <input type="text" placeholder="0" value={vitalsInputs.douleur} onChange={e => setVitalsInputs({...vitalsInputs, douleur: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Archive size={14}/> Selles</label>
                <input type="text" placeholder="Normal" value={vitalsInputs.selles} onChange={e => setVitalsInputs({...vitalsInputs, selles: e.target.value})} />
              </div>
              <div className="entry-item">
                <label><Droplets size={14}/> Urines</label>
                <input type="text" placeholder="Normal / ml" value={vitalsInputs.urines} onChange={e => setVitalsInputs({...vitalsInputs, urines: e.target.value})} />
              </div>
            </div>
          </div>
        </div>

        {/* Section Graphiques */}
        <div className="vitals-charts-grid">
          <div className="pp-card-v7 chart-card">
            <div className="card-header-v7"><h4>Tension & Pouls</h4></div>
            <div className="card-body-v7 chart-container">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                  <Legend iconType="circle" wrapperStyle={{fontSize: 10, paddingTop: 10}} />
                  <Line type="monotone" dataKey="sys" name="Systolique" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: '#2563eb'}} activeDot={{r: 6}} />
                  <Line type="monotone" dataKey="dia" name="Diastolique" stroke="#60a5fa" strokeWidth={3} dot={{r: 4, fill: '#60a5fa'}} />
                  <Line type="monotone" dataKey="p" name="Pouls" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pp-card-v7 chart-card">
            <div className="card-header-v7"><h4>Température & Glycémie</h4></div>
            <div className="card-body-v7 chart-container">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                  <Legend iconType="circle" wrapperStyle={{fontSize: 10, paddingTop: 10}} />
                  <Area type="monotone" dataKey="t" name="Temp" stroke="#f59e0b" fill="url(#colorTemp)" strokeWidth={3} />
                  <Area type="monotone" dataKey="g" name="Glyc" stroke="#10b981" fill="url(#colorGlyc)" strokeWidth={3} />
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorGlyc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Historique Détaillé */}
        <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><History size={18}/> <h3>Historique des Mesures</h3></div>
          </div>
          <div className="card-body-v7 p-0">
            <div className="vitals-table-wrapper">
              <table className="v7-table">
                <thead>
                  <tr>
                    <th>Date / Heure</th>
                    <th>TA</th>
                    <th>Pouls</th>
                    <th>T°C</th>
                    <th>Glyc</th>
                    <th>SpO2</th>
                    <th>Poids</th>
                    <th>Douleur</th>
                    <th>Selles/Urines</th>
                  </tr>
                </thead>
                <tbody>
                  {vitalsHistory.map((v, i) => (
                    <tr key={i}>
                      <td className="font-bold text-slate-500">{v.date}</td>
                      <td><span className="vital-val-tag blue">{v.ta || '-'}</span></td>
                      <td><span className="vital-val-tag red">{v.pouls || '-'}</span></td>
                      <td><span className="vital-val-tag orange">{v.temp || '-'}°</span></td>
                      <td><span className="vital-val-tag green">{v.glyc || '-'}</span></td>
                      <td><span className="vital-val-tag cyan">{v.spo2 || '-'}%</span></td>
                      <td>{v.poids || '-'} kg</td>
                      <td>{v.douleur ? <span className={`pain-tag p-${v.douleur}`}>{v.douleur}/10</span> : '-'}</td>
                      <td>
                        <div className="flex flex-col gap-2 text-xs">
                          {v.selles && <span>S: {v.selles}</span>}
                          {v.urines && <span>U: {v.urines}</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderObs = () => (
    <div className="pp-tab-content animate-fade-in">
       <div className="pp-card-v7 premium-obs">
          <div className="card-header-v7">
            <div className="ch-title"><MessageSquare size={18} className="text-blue-500"/> <h3>Observations & Transmissions</h3></div>
            <div className="flex gap-8">
               <button className={`filter-pill sm ${obsType === 'Médical' ? 'active' : ''}`} onClick={() => setObsType('Médical')}>Médical</button>
               <button className={`filter-pill sm ${obsType === 'Soins' ? 'active' : ''}`} onClick={() => setObsType('Soins')}>Soins</button>
            </div>
          </div>
          <div className="card-body-v7 p-0">
             <div className="obs-input-container-v7">
                <textarea 
                  className="cf-obs-textarea-v7" 
                  placeholder="Saisir une nouvelle observation clinique ou sociale..." 
                  value={newObsText}
                  onChange={e => setNewObsText(e.target.value)}
                />
                <div className="obs-toolbar-v7">
                   <div className="flex gap-12 text-slate-400">
                      <button className="icon-btn-s"><Mic size={18}/></button>
                      <button className="icon-btn-s"><Camera size={18}/></button>
                      <button className="icon-btn-s"><Paperclip size={18}/></button>
                   </div>
                   <button className="btn-v7 primary" onClick={async () => {
                     if (!newObsText) return;
                     await createObservation(id!, { content: newObsText, author: 'Soignant' });
                     setNewObsText('');
                     fetchPatientDetails(id!);
                   }}>
                     <Send size={16}/> Transmettre
                   </button>
                </div>
             </div>
             
             <div className="obs-history-v7-modern">
                {obsHistory.length === 0 ? (
                  <div className="p-48 text-center text-slate-400 italic">Aucune observation pour le moment.</div>
                ) : (
                  obsHistory.map((o, i) => (
                    <div key={i} className="obs-card-modern">
                      <div className="oc-header">
                        <div className="oc-author">
                           <div className="oc-avatar">{o.author[0]}</div>
                           <div>
                             <strong>{o.author}</strong>
                             <span>{o.date}</span>
                           </div>
                        </div>
                        <span className={`oc-tag ${o.type.toLowerCase()}`}>{o.type}</span>
                      </div>
                      <p className="oc-text">{o.text}</p>
                    </div>
                  ))
                )}
             </div>
          </div>
       </div>
    </div>
  );

  const handleUpdateMedStatus = async (medId: string, newStatus: string) => {
    if (!id) return;
    try {
      const med = medsList.find(m => m.id === medId);
      if (med) {
        await updateMedication(id, medId, { ...med, status: newStatus });
        fetchPatientDetails(id);
      }
    } catch (e) {
      alert('Erreur lors de la mise à jour du statut.');
    }
  };

  const renderMedicaments = () => (
    <div className="pp-tab-content animate-fade-in">
      <div className="pp-card-v7">
        <div className="card-header-v7">
          <div className="ch-title"><Pill size={18} className="text-blue-600"/> <h3>Plan de Médication</h3></div>
          <button className="btn-v7 primary sm" onClick={() => setShowAddMedModal(true)}><Plus size={14}/> Nouveau Médicament</button>
        </div>
        <div className="card-body-v7 p-0">
          <table className="v7-table meds-table-workstation">
            <thead>
              <tr>
                <th style={{ width: '25%' }}>Médicament</th>
                <th className="text-center dosage-col">M</th>
                <th className="text-center dosage-col">Mi</th>
                <th className="text-center dosage-col">S</th>
                <th className="text-center dosage-col">N</th>
                <th>Remarques</th>
                <th>Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {medsList.map((m, i) => {
                const isEditing = editingField === `med-${m.id}`;
                return (
                  <tr key={i}>
                    <td>
                      {isEditing ? (
                        <input 
                          className="edit-input-v7" 
                          value={m.nom} 
                          onChange={e => {
                            const newList = [...medsList];
                            newList[i].nom = e.target.value;
                            setMedsList(newList);
                          }} 
                        />
                      ) : (
                        <div className="font-bold">{m.nom} <span className="text-xs text-slate-400 block font-normal">{m.dosage}</span></div>
                      )}
                    </td>
                    <td className="text-center dosage-col">
                      {isEditing ? (
                        <input className="edit-input-mini" value={m.m} onChange={e => {
                          const newList = [...medsList];
                          newList[i].m = e.target.value;
                          setMedsList(newList);
                        }} />
                      ) : (
                        <div className={`prise-box mx-auto ${m.m !== '0' ? 'active' : ''}`}>{m.m}</div>
                      )}
                    </td>
                    <td className="text-center dosage-col">
                      {isEditing ? (
                        <input className="edit-input-mini" value={m.mi} onChange={e => {
                          const newList = [...medsList];
                          newList[i].mi = e.target.value;
                          setMedsList(newList);
                        }} />
                      ) : (
                        <div className={`prise-box mx-auto ${m.mi !== '0' ? 'active' : ''}`}>{m.mi}</div>
                      )}
                    </td>
                    <td className="text-center dosage-col">
                      {isEditing ? (
                        <input className="edit-input-mini" value={m.s} onChange={e => {
                          const newList = [...medsList];
                          newList[i].s = e.target.value;
                          setMedsList(newList);
                        }} />
                      ) : (
                        <div className={`prise-box mx-auto ${m.s !== '0' ? 'active' : ''}`}>{m.s}</div>
                      )}
                    </td>
                    <td className="text-center dosage-col">
                      {isEditing ? (
                        <input className="edit-input-mini" value={m.n} onChange={e => {
                          const newList = [...medsList];
                          newList[i].n = e.target.value;
                          setMedsList(newList);
                        }} />
                      ) : (
                        <div className={`prise-box mx-auto ${m.n !== '0' ? 'active' : ''}`}>{m.n}</div>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input className="edit-input-v7" value={m.remarques} onChange={e => {
                          const newList = [...medsList];
                          newList[i].remarques = e.target.value;
                          setMedsList(newList);
                        }} />
                      ) : (
                        <span className="text-xs text-slate-500">{m.remarques}</span>
                      )}
                    </td>
                    <td>
                      <span className={`status-tag ${m.status.toLowerCase()}`}>
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-8">
                        {isEditing ? (
                          <>
                            <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                            <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
                          </>
                        ) : (
                          <>
                            <button className="action-btn-mini edit" title="Modifier la ligne" onClick={() => setEditingField(`med-${m.id}`)}><Edit3 size={14}/></button>
                            <button className="action-btn-mini reserve" title="Mettre en réserve" onClick={() => handleUpdateMedStatus(m.id, 'En Réserve')}><Archive size={14}/></button>
                            <button className="action-btn-mini stop" title="Stopper" onClick={() => handleUpdateMedStatus(m.id, 'Stoppé')}><X size={14}/></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAssurances = () => (
    <div className="pp-tab-content animate-fade-in">
       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><ShieldCheck size={18}/> <h3>Assurance & Facturation</h3></div>
            {editingField === 'assurance' ? (
              <div className="flex gap-8">
                <button className="btn-v7 primary sm" onClick={saveInline}>Sauver</button>
                <button className="btn-v7 outline sm" onClick={() => setEditingField(null)}>Annuler</button>
              </div>
            ) : (
              <button className="icon-btn-v7" onClick={() => setEditingField('assurance')}><Edit3 size={14}/></button>
            )}
          </div>
          <div className="card-body-v7">
             {editingField === 'assurance' ? (
               <div className="edit-form-v7 grid grid-cols-3 gap-16">
                 <div className="input-group">
                   <label>Assureur</label>
                   <input className="cf-input-v7" value={patient.assurance?.nom} onChange={e => setPatient((prev: any) => ({...prev, assurance: {...(prev.assurance || {}), nom: e.target.value}}))} />
                 </div>
                 <div className="input-group">
                   <label>N° Assuré</label>
                   <input className="cf-input-v7" value={patient.assurance?.numero} onChange={e => setPatient((prev: any) => ({...prev, assurance: {...(prev.assurance || {}), numero: e.target.value}}))} />
                 </div>
                 <div className="input-group">
                   <label>Type de couverture</label>
                   <select className="cf-input-v7" value={patient.assurance?.type} onChange={e => setPatient((prev: any) => ({...prev, assurance: {...(prev.assurance || {}), type: e.target.value}}))}>
                     <option>LAMal</option>
                     <option>LCA</option>
                     <option>AI</option>
                     <option>LAA</option>
                   </select>
                 </div>
               </div>
             ) : (
               <div className="ins-details-v7">
                  <div className="data-row"><span>Nom</span><strong>{patient.assurance?.nom}</strong></div>
                  <div className="data-row"><span>N°</span><strong>{patient.assurance?.numero}</strong></div>
                  <div className="data-row"><span>Type</span><strong>{patient.assurance?.type}</strong></div>
               </div>
             )}
          </div>
       </div>
    </div>
  );

  const renderChronologie = () => (
    <div className="pp-tab-content animate-fade-in">
       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><History size={18}/> <h3>Chronologie du dossier</h3></div>
          </div>
          <div className="card-body-v7">
             <p className="text-slate-500 italic">Historique des modifications en cours d'implémentation...</p>
          </div>
       </div>
    </div>
  );

  const renderSmartReport = () => (
    <div className="pp-tab-content animate-fade-in">
      <div className="pp-card-v7">
        <div className="card-header-v7">
          <div className="ch-title"><Sparkles size={18} color="#8b5cf6"/> <h3>Analyse Prédictive IA</h3></div>
          <button className="btn-v7 primary sm" onClick={() => alert('Génération en cours...')}>Actualiser l'analyse</button>
        </div>
        <div className="card-body-v7">
           <div className="ai-report-box mb-24">
             <div className="flex items-center gap-12 mb-16">
               <div className="ai-status-badge">Analyse Stable</div>
               <span className="text-xs text-slate-400">Dernière mise à jour: Aujourd'hui à 14:30</span>
             </div>
             <p className="text-slate-600 leading-relaxed mb-16">
               Basé sur les dernières observations et signes vitaux, l'état clinique du patient présente une stabilité cardiovasculaire. 
               La compliance médicamenteuse est excellente. Point de vigilance : hydratation à surveiller suite aux épisodes de chaleur.
             </p>
           </div>
           
           <div className="pp-card-v7 inner">
             <div className="card-header-v7">
               <div className="ch-title"><MessageSquare size={16}/> <h3>Notes de l'Analyse</h3></div>
               <button className="btn-v7 primary sm" onClick={saveInline}>Sauver les notes</button>
             </div>
             <div className="card-body-v7">
               <textarea 
                 className="cf-input-v7 w-full" 
                 placeholder="Ajouter des précisions manuelles au rapport IA..." 
                 value={aiReportNotes}
                 onChange={e => setAiReportNotes(e.target.value)}
                 rows={3}
               />
             </div>
           </div>
        </div>
      </div>
    </div>
  );

  const handleEolFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const newDoc = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
          name: file.name,
          type: file.type,
          date: format(new Date(), 'dd.MM.yyyy HH:mm'),
          dataUrl: reader.result as string,
        };
        setEolDocuments(prev => [...prev, newDoc]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeEolDocument = (id: string) => {
    setEolDocuments(prev => prev.filter(d => d.id !== id));
  };

  const renderFinDeVie = () => (
    <div className="pp-tab-content animate-fade-in">
       {/* SECTION 1 — Documents de fin de vie */}
       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><Upload size={18} style={{ color: '#6366f1' }}/> <h3>Documents de fin de vie</h3></div>
            <label className="btn-v7 primary sm" style={{ cursor: 'pointer' }}>
              <Plus size={14}/> Ajouter un document
              <input type="file" multiple onChange={handleEolFileUpload} style={{ display: 'none' }} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
            </label>
          </div>
          <div className="card-body-v7">
            {eolDocuments.length === 0 ? (
              <p className="text-slate-400 text-sm italic">Aucun document enregistré. Déposez ici les directives anticipées scannées, certificats médicaux ou autres documents relatifs à la fin de vie.</p>
            ) : (
              <div className="eol-doc-list">
                {eolDocuments.map(doc => (
                  <div key={doc.id} className="eol-doc-item">
                    <div className="eol-doc-info">
                      <FileText size={18} style={{ color: '#6366f1', flexShrink: 0 }} />
                      <div>
                        <span className="eol-doc-name">{doc.name}</span>
                        <span className="eol-doc-meta">{doc.date} &middot; {(doc.dataUrl?.length || 0) > 1024 ? `${((doc.dataUrl?.length || 0) / 1024).toFixed(0)} Ko` : ''}</span>
                      </div>
                    </div>
                    <div className="eol-doc-actions">
                      {doc.dataUrl && (
                        <a href={doc.dataUrl} download={doc.name} className="icon-btn-v7" title="Télécharger"><Download size={14} /></a>
                      )}
                      <button className="icon-btn-v7" onClick={() => removeEolDocument(doc.id)} title="Supprimer"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
       </div>

       {/* SECTION 2 — Directive anticipée (FMH version courte) */}
       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><FileText size={18} style={{ color: '#ec4899' }}/> <h3>Directive Anticipée — Version Courte FMH</h3></div>
          </div>
          <div className="card-body-v7">
            <p className="eol-form-intro">Conformément au modèle de la Fédération des Médecins Suisses (FMH), ce formulaire permet au patient d&apos;exprimer ses volontés concernant les soins médicaux en cas d&apos;incapacité de discernement. Pour être valable juridiquement, le document imprimé doit être daté et signé à la main.</p>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Représentant thérapeutique</h4>
              <p className="eol-section-desc">Personne de confiance habilitée à prendre les décisions médicales si le patient n&apos;est plus capable de discernement.</p>
              <div className="eol-form-row">
                <div className="eol-field">
                  <label>Nom complet</label>
                  <input className="cf-input-v7" value={directiveAnticipee.representantNom} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, representantNom: e.target.value }))} placeholder="Prénom et Nom" />
                </div>
                <div className="eol-field">
                  <label>Lien de parenté / Relation</label>
                  <input className="cf-input-v7" value={directiveAnticipee.representantRelation} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, representantRelation: e.target.value }))} placeholder="Ex: fille, conjoint, ami" />
                </div>
              </div>
              <div className="eol-form-row">
                <div className="eol-field">
                  <label>Téléphone</label>
                  <input className="cf-input-v7" value={directiveAnticipee.representantPhone} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, representantPhone: e.target.value }))} placeholder="+41 XX XXX XX XX" />
                </div>
                <div className="eol-field">
                  <label>Email</label>
                  <input className="cf-input-v7" value={directiveAnticipee.representantEmail} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, representantEmail: e.target.value }))} placeholder="email@exemple.ch" />
                </div>
              </div>
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Médecin traitant</h4>
              <div className="eol-form-row">
                <div className="eol-field">
                  <label>Nom du médecin</label>
                  <input className="cf-input-v7" value={directiveAnticipee.medecinTraitantNom} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, medecinTraitantNom: e.target.value }))} placeholder="Dr. ..." />
                </div>
                <div className="eol-field">
                  <label>Téléphone</label>
                  <input className="cf-input-v7" value={directiveAnticipee.medecinTraitantPhone} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, medecinTraitantPhone: e.target.value }))} placeholder="+41 XX XXX XX XX" />
                </div>
              </div>
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Objectif thérapeutique général</h4>
              <p className="eol-section-desc">En cas d&apos;urgence, de maladie grave ou d&apos;état irréversible, le patient souhaite que les traitements médicaux visent prioritairement :</p>
              <div className="eol-radio-group">
                <label className={`eol-radio-card ${directiveAnticipee.objectifTherapeutique === 'maintien' ? 'selected' : ''}`}>
                  <input type="radio" name="objectif" value="maintien" checked={directiveAnticipee.objectifTherapeutique === 'maintien'} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, objectifTherapeutique: e.target.value as any }))} />
                  <div className="eol-radio-content">
                    <strong>Maintien en vie</strong>
                    <span>Toutes les mesures médicales indiquées (y compris réanimation, soins intensifs) doivent être entreprises pour prolonger la vie.</span>
                  </div>
                </label>
                <label className={`eol-radio-card ${directiveAnticipee.objectifTherapeutique === 'soulagement' ? 'selected' : ''}`}>
                  <input type="radio" name="objectif" value="soulagement" checked={directiveAnticipee.objectifTherapeutique === 'soulagement'} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, objectifTherapeutique: e.target.value as any }))} />
                  <div className="eol-radio-content">
                    <strong>Allègement des souffrances</strong>
                    <span>Priorité au confort et aux soins palliatifs. Renonciation aux mesures lourdes de maintien en vie si l&apos;issue est la fin de vie ou une dépendance sévère.</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Instructions pour la prise en charge des symptômes</h4>
              <p className="eol-section-desc">Souhaits concernant le traitement de la douleur, de l&apos;anxiété, de la détresse respiratoire et autres symptômes pénibles.</p>
              <textarea className="cf-input-v7" value={directiveAnticipee.instructionsSymptomes} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, instructionsSymptomes: e.target.value }))} placeholder="Ex: Je souhaite un traitement efficace de la douleur, même si cela devait accélérer le décès. Je refuse toute alimentation artificielle..." rows={4} />
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Don d&apos;organes</h4>
              <div className="eol-radio-group inline">
                <label className={`eol-radio-card compact ${directiveAnticipee.donOrganes === 'oui' ? 'selected' : ''}`}>
                  <input type="radio" name="donOrganes" value="oui" checked={directiveAnticipee.donOrganes === 'oui'} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, donOrganes: e.target.value as any }))} />
                  <span>Je consens au don d&apos;organes</span>
                </label>
                <label className={`eol-radio-card compact ${directiveAnticipee.donOrganes === 'non' ? 'selected' : ''}`}>
                  <input type="radio" name="donOrganes" value="non" checked={directiveAnticipee.donOrganes === 'non'} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, donOrganes: e.target.value as any }))} />
                  <span>Je refuse le don d&apos;organes</span>
                </label>
              </div>
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Valeurs personnelles</h4>
              <p className="eol-section-desc">Conception de la vie, de la maladie et de la mort, souhaits spirituels ou religieux.</p>
              <textarea className="cf-input-v7" value={directiveAnticipee.valeursPersonnelles} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, valeursPersonnelles: e.target.value }))} placeholder="Ex: Pour moi, la qualité de vie prime sur la durée. Je souhaite pouvoir mourir dans la dignité, entouré de mes proches..." rows={3} />
            </div>

            <div className="eol-form-section">
              <h4 className="eol-section-title">Validation</h4>
              <div className="eol-form-row">
                <div className="eol-field">
                  <label>Lieu</label>
                  <input className="cf-input-v7" value={directiveAnticipee.lieuSignature} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, lieuSignature: e.target.value }))} placeholder="Ville" />
                </div>
                <div className="eol-field">
                  <label>Date</label>
                  <input className="cf-input-v7" type="date" value={directiveAnticipee.dateSignature} onChange={e => setDirectiveAnticipee(prev => ({ ...prev, dateSignature: e.target.value }))} />
                </div>
              </div>
              <div className="eol-validation-notice">
                <AlertCircle size={16} />
                <span>Pour être juridiquement valable en Suisse, ce document doit être imprimé, daté et signé à la main par le patient. La FMH recommande de le relire et confirmer tous les deux ans. L&apos;équipe soignante doit pouvoir y accéder rapidement.</span>
              </div>
            </div>
          </div>
       </div>

       {/* SECTION 3 — Notes libres */}
       <div className="pp-card-v7">
          <div className="card-header-v7">
            <div className="ch-title"><Heart size={18} style={{ color: '#f43f5e' }}/> <h3>Notes complémentaires</h3></div>
            <button className="btn-v7 primary sm" onClick={saveInline}><Save size={14}/> Enregistrer</button>
          </div>
          <div className="card-body-v7">
             <textarea 
               className="cf-input-v7" 
               placeholder="Notes détaillées sur les volontés du patient, directives anticipées, personnes de confiance..."
               value={eolNotes}
               onChange={e => setEolNotes(e.target.value)}
               rows={6}
             />
          </div>
       </div>
    </div>
  );

  const handleExtractMedication = async (source: 'pdf' | 'photo' | 'text') => {
    setExtractSource(source);
    setExtractingMed(true);
    setExtractedMeds([]);
    
    // Simulation d'extraction IA
    setTimeout(() => {
      const mockResults = [
        { nom: 'Dafalgan', dosage: '1g', m: '1', mi: '0', s: '1', n: '0', remarques: 'Si douleurs' },
        { nom: 'Xarelto', dosage: '20mg', m: '0', mi: '0', s: '1', n: '0', remarques: 'Pendant le repas' },
        { nom: 'Temesta', dosage: '1mg', m: '0', mi: '0', s: '0', n: '1', remarques: 'Au coucher' }
      ];
      
      const verified = mockResults.map(m => {
        const isDuplicate = medsList.some(ex => ex.nom.toLowerCase() === m.nom.toLowerCase());
        return { ...m, isDuplicate, id: Math.random().toString(36).substr(2, 9) };
      });
      
      setExtractedMeds(verified);
      setExtractingMed(false);
    }, 2500);
  };

  const saveExtractedMeds = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const toSave = extractedMeds.filter(m => !m.isDuplicate);
      for (const med of toSave) {
        const dosage = `${med.m}-${med.mi}-${med.s}-${med.n}`;
        await createMedication(id, { name: med.nom, dosage, notes: med.remarques });
      }
      setShowAddMedModal(false);
      setExtractedMeds([]);
      fetchPatientDetails(id);
      alert(`${toSave.length} médicaments importés avec succès.`);
    } catch (e) {
      alert('Erreur lors de l\'importation.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <Layout title="" showBack>
      <div className="cf-loading-screen"><RefreshCw size={48} className="spin-icon" /><p>Chargement...</p></div>
    </Layout>
  );

  if (!patient) return (
    <Layout title="" showBack>
      <div className="cf-error-screen"><h2>Patient introuvable</h2><button onClick={() => navigate('/patients')}>Retour</button></div>
    </Layout>
  );

  return (
    <Layout title="" showBack>
      <div className="cf-container">
        <header className="cf-page-header">
          <div className="pp-banner-premium" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '32px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)', marginBottom: '32px' }}>
            <div className="pp-profile-header-v7" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div className="pp-avatar-v7-large" style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800 }}>
                {patient.lastName[0]}{patient.firstName[0]}
              </div>
              <div className="pp-identity-v7">
                <h1 className="cf-page-title" style={{ fontSize: '2.25rem', marginBottom: '8px' }}>{patient.lastName} {patient.firstName}</h1>
                <div className="pp-meta-v7" style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={18}/> {patient.dob ? format(new Date(patient.dob), 'dd.MM.yyyy') : '-'}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={18}/> {patient.address}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Activity size={18} color="#10b981"/> {patient.status}</span>
                </div>
              </div>
            </div>
            <div className="pp-actions-v7" style={{ display: 'flex', gap: '12px' }}>
               <button className="cf-btn-circle" onClick={() => setShowAlertModal(true)} style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1px solid var(--border-color)', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                 <AlertCircle size={24} color="#f59e0b"/>
               </button>
               <button className="cf-btn cf-btn-primary" onClick={() => handleEdit('Dossier Complet')} style={{ padding: '12px 24px', borderRadius: 'var(--radius-md)', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <Edit3 size={18}/> Modifier le dossier
               </button>
            </div>
          </div>

          <nav className="cf-pills-nav">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                className={`cf-pill-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon size={22} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </header>

        <main className="pp-content-area-v7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'info' && renderInfo()}
              {activeTab === 'dossier' && renderDossier()}
              {activeTab === 'vitaux' && renderVitaux()}
              {activeTab === 'obs' && renderObs()}
              {activeTab === 'meds' && renderMedicaments()}
              {activeTab === 'assurances' && renderAssurances()}
              {activeTab === 'chronologie' && renderChronologie()}
              {activeTab === 'smart-report' && renderSmartReport()}
              {activeTab === 'findevie' && renderFinDeVie()}
            </motion.div>
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {showAlertModal && (
            <motion.div className="cf-modal-overlay" onClick={() => setShowAlertModal(false)}>
              <motion.div className="cf-modal-content premium" onClick={e => e.stopPropagation()}>
                <div className="modal-header-v7"><h3>Alertes</h3><button onClick={() => setShowAlertModal(false)}><X/></button></div>
                <div className="modal-body-v7">
                  <textarea className="cf-input-v7" value={clinicalRemark} onChange={e => setClinicalRemark(e.target.value)} rows={4} />
                </div>
                <div className="modal-footer-v7"><button className="btn-v7 primary" onClick={() => setShowAlertModal(false)}>Fermer</button></div>
              </motion.div>
            </motion.div>
          )}

          {showAddMedModal && (
            <motion.div className="cf-modal-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
              <motion.div className="cf-modal-content premium med-ai-modal" initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}}>
                <div className="modal-header-v7">
                  <div className="flex items-center gap-12">
                    <div className="modal-icon-bg purple"><Pill size={20}/></div>
                    <div>
                      <h3>Ajouter Médicaments (IA)</h3>
                      <p className="text-xs text-slate-400">Extraction intelligente haute précision</p>
                    </div>
                  </div>
                  <button className="icon-btn-s" onClick={() => { setShowAddMedModal(false); setExtractedMeds([]); }}><X/></button>
                </div>

                <div className="modal-body-v7">
                  {!extractSource && !extractingMed ? (
                    <div className="extract-options-grid">
                      <button className="extract-opt-card" onClick={() => handleExtractMedication('pdf')}>
                        <div className="opt-icon red"><FileText size={32}/></div>
                        <strong>Fichier PDF</strong>
                        <span>Ordonnance, plan de soin...</span>
                      </button>
                      <button className="extract-opt-card" onClick={() => handleExtractMedication('photo')}>
                        <div className="opt-icon blue"><Camera size={32}/></div>
                        <strong>Photo / Capture</strong>
                        <span>Scan direct, photo mobile...</span>
                      </button>
                      <button className="extract-opt-card" onClick={() => handleExtractMedication('text')}>
                        <div className="opt-icon purple"><File size={32}/></div>
                        <strong>Copier / Coller</strong>
                        <span>Texte brut, email...</span>
                      </button>
                    </div>
                  ) : extractingMed ? (
                    <div className="extract-loading">
                      <div className="ai-loader-ring">
                        <Sparkles size={40} className="ai-sparkle-spin" />
                      </div>
                      <h4>Analyse IA en cours...</h4>
                      <p>Extraction des noms, dosages et moments de prise</p>
                    </div>
                  ) : (
                    <div className="extract-results">
                      <div className="results-header">
                        <span className="text-sm font-bold">{extractedMeds.length} médicaments détectés</span>
                        <button className="text-blue-600 text-sm font-bold" onClick={() => setExtractSource(null)}>Changer de source</button>
                      </div>
                      
                      <div className="results-list">
                        {extractedMeds.map((m, idx) => (
                          <div key={idx} className={`result-item-card ${m.isDuplicate ? 'duplicate' : ''}`}>
                            <div className="ri-main">
                              <div className="ri-identity">
                                <strong>{m.nom}</strong>
                                <span>{m.dosage}</span>
                              </div>
                              <div className="ri-schedule">
                                <div className="schedule-pills">
                                  <span className={m.m !== '0' ? 'active' : ''}>M</span>
                                  <span className={m.mi !== '0' ? 'active' : ''}>Mi</span>
                                  <span className={m.s !== '0' ? 'active' : ''}>S</span>
                                  <span className={m.n !== '0' ? 'active' : ''}>N</span>
                                </div>
                              </div>
                            </div>
                            <div className="ri-meta">
                              <span className="text-xs italic text-slate-500">{m.remarques}</span>
                              {m.isDuplicate && (
                                <span className="error-tag"><AlertTriangle size={12}/> Doublon détecté</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="modal-footer-v7 mt-24">
                        <button className="btn-v7 outline" onClick={() => { setShowAddMedModal(false); setExtractedMeds([]); }}>Annuler</button>
                        <button className="btn-v7 primary" onClick={saveExtractedMeds}>
                          <CheckCircle size={16}/> Confirmer l'importation
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default PatientDetails;
