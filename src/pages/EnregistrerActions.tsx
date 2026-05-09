import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { 
  Banknote, ParkingCircle, Plus, Save, Check, X, Camera, 
  Search, Package, Trash2
} from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { getPatients } from '../services/patientService';
import { saveAdvance, submitSupplyOrder } from '../services/prestationTrackingService';
import api from '../services/api';
import { format } from 'date-fns';
import './EnregistrerActions.css';

const EnregistrerActions: React.FC = () => {
  const { user } = useAuthContext();
  const [activeForm, setActiveForm] = useState<'argent' | 'parking' | 'commande' | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  /* ── Patients list ── */
  const [patients, setPatients] = useState<any[]>([]);
  const [patientsLoaded, setPatientsLoaded] = useState(false);

  useEffect(() => {
    getPatients()
      .then(data => { setPatients(Array.isArray(data) ? data : []); setPatientsLoaded(true); })
      .catch(() => setPatientsLoaded(true));
  }, []);

  /* ── Argent Patient form state ── */
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [showPatientList, setShowPatientList] = useState(false);
  const [montant, setMontant] = useState('');
  const [motif, setMotif] = useState('');
  const [categorie, setCategorie] = useState('pharmacie');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /* ── Parking form state ── */
  const [parkingMontant, setParkingMontant] = useState('');
  const [parkingLieu, setParkingLieu] = useState('');
  const [parkingPhoto, setParkingPhoto] = useState<string | null>(null);
  const [savingParking, setSavingParking] = useState(false);

  /* ── Commande form state ── */
  const [commandeType, setCommandeType] = useState<'patient' | 'institution'>('patient');
  const [commandeItems, setCommandeItems] = useState<{ productName: string; productType: string; quantity: number; unit: string; comments: string }[]>([]);
  const [newProductName, setNewProductName] = useState('');
  const [newProductType, setNewProductType] = useState('consommable');
  const [newQuantity, setNewQuantity] = useState('1');
  const [newUnit, setNewUnit] = useState('pièce');
  const [newComments, setNewComments] = useState('');
  const [commandePatient, setCommandePatient] = useState<any>(null);
  const [commandePatientSearch, setCommandePatientSearch] = useState('');
  const [showCommandePatientList, setShowCommandePatientList] = useState(false);
  const [savingCommande, setSavingCommande] = useState(false);
  const [commandeNotes, setCommandeNotes] = useState('');
  const [sendToPharmacy, setSendToPharmacy] = useState(true);

  const filteredPatients = patientSearch.trim()
    ? patients.filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(patientSearch.toLowerCase()))
    : patients.slice(0, 20);

  const filteredCommandePatients = commandePatientSearch.trim()
    ? patients.filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(commandePatientSearch.toLowerCase()))
    : patients.slice(0, 20);

  /* ── Commande helpers ── */
  const addItem = () => {
    if (!newProductName) return;
    setCommandeItems(prev => [...prev, {
      productName: newProductName,
      productType: newProductType,
      quantity: parseInt(newQuantity) || 1,
      unit: newUnit,
      comments: newComments
    }]);
    setNewProductName(''); setNewQuantity('1'); setNewComments('');
  };

  const removeItem = (idx: number) => {
    setCommandeItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveCommande = useCallback(async () => {
    if (commandeItems.length === 0 || !user) return;
    if (commandeType === 'patient' && !commandePatient) return;
    setSavingCommande(true);
    try {
      const result = await submitSupplyOrder({
        patientId: commandeType === 'patient' ? commandePatient.id : 'institution',
        patientName: commandeType === 'patient' ? `${commandePatient.firstName} ${commandePatient.lastName}` : 'Institution',
        employeeId: user.id,
        employeeName: user.name,
        items: commandeItems,
        notes: commandeNotes || undefined,
      });

      let msg = `Commande de ${commandeItems.length} article(s) enregistrée`;

      // Send email to pharmacy if checked
      if (sendToPharmacy && result?.order?.id && commandeType === 'patient' && commandePatient) {
        try {
          await api.post('/planning/send-order-email', {
            orderId: result.order.id,
            patientId: commandePatient.id,
            patientName: `${commandePatient.firstName} ${commandePatient.lastName}`,
            items: commandeItems,
            notes: commandeNotes,
          });
          msg += ' et envoyée à la pharmacie';
        } catch (e: any) {
          msg += ` (email: ${e?.response?.data?.error || 'non envoyé'})`;
        }
      }

      setToast({ msg, ok: true });
      setActiveForm(null);
      setCommandeItems([]); setCommandePatient(null); setCommandePatientSearch(''); setCommandeNotes('');
    } catch {
      setToast({ msg: 'Erreur lors de la commande.', ok: false });
    } finally {
      setSavingCommande(false);
      setTimeout(() => setToast(null), 4000);
    }
  }, [commandeItems, commandeType, commandePatient, commandeNotes, sendToPharmacy, user]);

  const handlePhoto = (cb: (b64: string) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => cb(reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  /* ── Save Argent ── */
  const handleSaveArgent = useCallback(async () => {
    if (!selectedPatient || !montant || !user) return;
    setSaving(true);
    try {
      await saveAdvance({
        employeeId: user.id,
        patientId: selectedPatient.id,
        patientName: `${selectedPatient.firstName} ${selectedPatient.lastName}`,
        date: format(new Date(), 'yyyy-MM-dd'),
        categorie,
        montant: parseFloat(montant),
        ticketPhotoUrl: photoBase64 || undefined,
        commentaires: motif || undefined,
      });
      setToast({ msg: `Avance de ${montant} CHF enregistrée pour ${selectedPatient.firstName} ${selectedPatient.lastName}`, ok: true });
      setActiveForm(null);
      setSelectedPatient(null); setPatientSearch(''); setMontant(''); setMotif(''); setPhotoBase64(null);
    } catch {
      setToast({ msg: 'Erreur lors de l\'enregistrement.', ok: false });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 4000);
    }
  }, [selectedPatient, montant, user, categorie, motif, photoBase64]);

  /* ── Argent Patient Form ── */
  const renderArgentForm = () => (
    <motion.div className="ea-form-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="ea-form-header">
        <Banknote size={24} />
        <h3>Avance Argent Patient</h3>
        <button className="ea-close-btn" onClick={() => setActiveForm(null)}><X size={20} /></button>
      </div>
      <div className="ea-form-body">
        {/* Recherche patient */}
        <div className="ea-input-group">
          <label>Patient</label>
          <div className="ea-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder={selectedPatient ? `${selectedPatient.firstName} ${selectedPatient.lastName}` : 'Rechercher un patient...'}
              value={patientSearch}
              onChange={e => { setPatientSearch(e.target.value); setShowPatientList(true); if (selectedPatient) { setSelectedPatient(null); setPatientSearch(e.target.value); } }}
              onFocus={() => setShowPatientList(true)}
            />
            {patientSearch && (
              <button className="ea-clear-btn" onClick={() => { setPatientSearch(''); setSelectedPatient(null); }}><X size={14} /></button>
            )}
          </div>
          {showPatientList && !selectedPatient && (
            <div className="ea-patient-dropdown">
              {!patientsLoaded && <div className="ea-dropdown-hint">Chargement...</div>}
              {patientsLoaded && filteredPatients.length === 0 && (
                <div className="ea-dropdown-hint">Aucun patient trouvé</div>
              )}
              {filteredPatients.map(p => (
                <div
                  key={p.id}
                  className="ea-patient-option"
                  onClick={() => { setSelectedPatient(p); setPatientSearch(''); setShowPatientList(false); }}
                >
                  <span className="ea-patient-name">{p.firstName} {p.lastName}</span>
                  <span className="ea-patient-dob">{p.dob ? format(new Date(p.dob), 'dd.MM.yyyy') : ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ea-input-group">
          <label>Catégorie</label>
          <div className="ea-cat-pills">
            {['pharmacie', 'courses', 'divers'].map(c => (
              <button key={c} className={`ea-cat-pill ${categorie === c ? 'active' : ''}`} onClick={() => setCategorie(c)}>
                {c === 'pharmacie' ? 'Pharmacie' : c === 'courses' ? 'Courses' : 'Divers'}
              </button>
            ))}
          </div>
        </div>

        <div className="ea-input-group">
          <label>Montant (CHF)</label>
          <input type="number" step="0.05" min="0" placeholder="0.00" value={montant} onChange={e => setMontant(e.target.value)} />
        </div>

        <div className="ea-input-group">
          <label>Détails / Motif</label>
          <textarea rows={3} placeholder="Ex: Pharmacie Sun Store, achat Doliprane 1g..." value={motif} onChange={e => setMotif(e.target.value)} />
        </div>

        <div className="ea-photo-box" onClick={() => handlePhoto(setPhotoBase64)}>
          {photoBase64 ? (
            <img src={photoBase64} alt="Ticket" className="ea-photo-thumb" />
          ) : (
            <>
              <Camera size={24} />
              <span>Ajouter une photo du ticket</span>
            </>
          )}
        </div>
      </div>
      <div className="ea-form-footer">
        <button className="ea-btn outline" onClick={() => setActiveForm(null)}>Annuler</button>
        <button className="ea-btn primary" onClick={handleSaveArgent} disabled={!selectedPatient || !montant || saving}>
          {saving ? 'Enregistrement...' : <><Save size={18} /> Enregistrer l'avance</>}
        </button>
      </div>
    </motion.div>
  );

  /* ── Parking Form ── */
  const handleSaveParking = useCallback(async () => {
    if (!parkingMontant || !user) return;
    setSavingParking(true);
    try {
      const { saveParking } = await import('../services/prestationTrackingService');
      await saveParking({
        employeeId: user.id,
        employeeName: user.name,
        date: format(new Date(), 'yyyy-MM-dd'),
        amount: parseFloat(parkingMontant),
        photo: parkingPhoto || undefined,
        comment: parkingLieu || undefined,
      });
      setToast({ msg: `Ticket parking de ${parkingMontant} CHF enregistré`, ok: true });
      setActiveForm(null);
      setParkingMontant(''); setParkingLieu(''); setParkingPhoto(null);
    } catch {
      setToast({ msg: 'Erreur lors de l\'enregistrement.', ok: false });
    } finally {
      setSavingParking(false);
      setTimeout(() => setToast(null), 4000);
    }
  }, [parkingMontant, parkingLieu, parkingPhoto, user]);

  const renderParkingForm = () => (
    <motion.div className="ea-form-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="ea-form-header">
        <ParkingCircle size={24} />
        <h3>Ticket Parking</h3>
        <button className="ea-close-btn" onClick={() => setActiveForm(null)}><X size={20} /></button>
      </div>
      <div className="ea-form-body">
        <div className="ea-input-group">
          <label>Montant (CHF)</label>
          <input type="number" step="0.05" min="0" placeholder="0.00" value={parkingMontant} onChange={e => setParkingMontant(e.target.value)} />
        </div>
        <div className="ea-input-group">
          <label>Lieu / Détails</label>
          <textarea rows={2} placeholder="Ex: Lausanne Centre, Zone Bleue..." value={parkingLieu} onChange={e => setParkingLieu(e.target.value)} />
        </div>
        <div className="ea-photo-box" onClick={() => handlePhoto(setParkingPhoto)}>
          {parkingPhoto ? (
            <img src={parkingPhoto} alt="Ticket parking" className="ea-photo-thumb" />
          ) : (
            <>
              <Camera size={24} />
              <span>Scanner le ticket</span>
            </>
          )}
        </div>
      </div>
      <div className="ea-form-footer">
        <button className="ea-btn outline" onClick={() => setActiveForm(null)}>Annuler</button>
        <button className="ea-btn primary" onClick={handleSaveParking} disabled={!parkingMontant || savingParking}>
          {savingParking ? 'Enregistrement...' : <><Save size={18} /> Enregistrer le ticket</>}
        </button>
      </div>
    </motion.div>
  );

  /* ── Commande Form ── */
  const renderCommandeForm = () => (
    <motion.div className="ea-form-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="ea-form-header">
        <Package size={24} />
        <h3>Commande de Matériel</h3>
        <button className="ea-close-btn" onClick={() => { setActiveForm(null); setCommandeItems([]); }}><X size={20} /></button>
      </div>
      <div className="ea-form-body">
        <div className="ea-cat-pills">
          <button className={`ea-cat-pill ${commandeType === 'patient' ? 'active' : ''}`} onClick={() => setCommandeType('patient')}>Pour un Patient</button>
          <button className={`ea-cat-pill ${commandeType === 'institution' ? 'active' : ''}`} onClick={() => setCommandeType('institution')}>Pour l'Institution</button>
        </div>

        {commandeType === 'patient' && (
          <div className="ea-input-group">
            <label>Patient</label>
            <div className="ea-search-wrap">
              <Search size={16} />
              <input
                type="text"
                placeholder={commandePatient ? `${commandePatient.firstName} ${commandePatient.lastName}` : 'Rechercher un patient...'}
                value={commandePatientSearch}
                onChange={e => { setCommandePatientSearch(e.target.value); setShowCommandePatientList(true); }}
                onFocus={() => setShowCommandePatientList(true)}
              />
            </div>
            {showCommandePatientList && !commandePatient && (
              <div className="ea-patient-dropdown">
                {filteredCommandePatients.map(p => (
                  <div key={p.id} className="ea-patient-option" onClick={() => { setCommandePatient(p); setCommandePatientSearch(''); setShowCommandePatientList(false); }}>
                    <span className="ea-patient-name">{p.firstName} {p.lastName}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="ea-input-group">
          <label>Articles</label>
          <div className="ea-items-list">
            {commandeItems.map((item, i) => (
              <div key={i} className="ea-item-row">
                <div className="ea-item-info">
                  <strong>{item.productName}</strong>
                  <span>{item.quantity}× {item.unit} · {item.productType}{item.comments ? ` — ${item.comments}` : ''}</span>
                </div>
                <button className="ea-item-del" onClick={() => removeItem(i)}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <div className="ea-item-add-row">
            <input placeholder="Article" value={newProductName} onChange={e => setNewProductName(e.target.value)} className="ea-item-input-name" />
            <input type="number" min="1" value={newQuantity} onChange={e => setNewQuantity(e.target.value)} className="ea-item-input-qty" />
            <select value={newUnit} onChange={e => setNewUnit(e.target.value)} className="ea-item-select">
              <option>pièce</option><option>boîte</option><option>flacon</option><option>paquet</option><option>litre</option><option>kit</option>
            </select>
            <select value={newProductType} onChange={e => setNewProductType(e.target.value)} className="ea-item-select">
              <option>consommable</option><option>médicament</option><option>matériel</option><option>protection</option>
            </select>
            <button className="ea-item-add-btn" onClick={addItem}><Plus size={16} /></button>
          </div>
          <input placeholder="Commentaire (optionnel)" value={newComments} onChange={e => setNewComments(e.target.value)} className="cf-input-v7" style={{ marginTop: 4 }} />
        </div>

        <div className="ea-input-group">
          <label>Notes complémentaires</label>
          <textarea rows={2} placeholder="Instructions particulières..." value={commandeNotes} onChange={e => setCommandeNotes(e.target.value)} />
        </div>

        {commandeType === 'patient' && (
          <label className="ea-checkbox-row">
            <input type="checkbox" checked={sendToPharmacy} onChange={e => setSendToPharmacy(e.target.checked)} />
            <span>Envoyer par email à la pharmacie du patient (adresse dans dossier patient)</span>
          </label>
        )}
      </div>
      <div className="ea-form-footer">
        <button className="ea-btn outline" onClick={() => { setActiveForm(null); setCommandeItems([]); }}>Annuler</button>
        <button className="ea-btn primary" onClick={handleSaveCommande} disabled={commandeItems.length === 0 || savingCommande}>
          {savingCommande ? 'Enregistrement...' : <><Save size={18} /> Commander {commandeItems.length} article{commandeItems.length > 1 ? 's' : ''}</>}
        </button>
      </div>
    </motion.div>
  );

  /* ── Close dropdown on click outside ── */
  useEffect(() => {
    if (!showPatientList) return;
    const handler = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest('.ea-search-wrap') && !el.closest('.ea-patient-dropdown')) {
        setShowPatientList(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPatientList]);

  return (
    <Layout title="Enregistrer">
      <div className="ea-container">
        <header className="ea-header">
          <div className="ea-title-row">
            <h2>Enregistrer</h2>
          </div>
          <p>Actions administratives rapides</p>
        </header>

        {toast && (
          <motion.div className={`ea-toast ${toast.ok ? '' : 'error'}`} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            {toast.ok ? <Check size={18} /> : <X size={18} />} {toast.msg}
          </motion.div>
        )}

        <div className="ea-grid">
          {!activeForm ? (
            <>
              <motion.div className="ea-card clickable" whileHover={{ scale: 1.02 }} onClick={() => setActiveForm('argent')}>
                <div className="ea-card-icon argent"><Banknote size={28} /></div>
                <div className="ea-card-info">
                  <h3>Argent Patient</h3>
                  <p>Enregistrer une avance ou un achat pour un patient</p>
                </div>
                <Plus size={18} className="ea-plus" />
              </motion.div>

              <motion.div className="ea-card clickable" whileHover={{ scale: 1.02 }} onClick={() => setActiveForm('parking')}>
                <div className="ea-card-icon parking"><ParkingCircle size={28} /></div>
                <div className="ea-card-info">
                  <h3>Ticket Parking</h3>
                  <p>Prendre en photo les frais de parking</p>
                </div>
                <Plus size={18} className="ea-plus" />
              </motion.div>

              <motion.div className="ea-card clickable" whileHover={{ scale: 1.02 }} onClick={() => setActiveForm('commande')}>
                <div className="ea-card-icon commande"><Package size={28} /></div>
                <div className="ea-card-info">
                  <h3>Commande</h3>
                  <p>Commander du matériel pour un patient ou l'institution</p>
                </div>
                <Plus size={18} className="ea-plus" />
              </motion.div>
            </>
          ) : (
            activeForm === 'argent' ? renderArgentForm() :
            activeForm === 'parking' ? renderParkingForm() :
            renderCommandeForm()
          )}
        </div>
      </div>
    </Layout>
  );
};

export default EnregistrerActions;
