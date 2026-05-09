import { useState, useMemo, useRef, useEffect } from 'react';
import { Package, Plus, Trash2, Send, Search, X, Building2, User, Pill, Stethoscope } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthContext } from '../context/AuthContext';
import { submitSupplyOrder } from '../services/prestationTrackingService';
import { PATIENTS } from '../data/patients';
import type { PatientData } from '../data/patients';
import './CommandeMateriel.css';

const PRODUCT_TYPES = [
  { value: 'medicament', label: 'Médicament', icon: Pill },
  { value: 'materiel_soin', label: 'Matériel de soin', icon: Stethoscope },
  { value: 'pansement', label: 'Pansement / Compresse', icon: Stethoscope },
  { value: 'consommable', label: 'Consommable', icon: Package },
  { value: 'materiel_institution', label: 'Matériel institution', icon: Building2 },
  { value: 'bureau', label: 'Fourniture bureau', icon: Package },
  { value: 'entretien', label: 'Produit entretien', icon: Package },
  { value: 'autre', label: 'Autre', icon: Package },
];

const UNITS = ['pièce', 'boîte', 'flacon', 'paquet', 'set', 'tube', 'flacon', 'litre', 'kg', 'rouleau', 'pack'];

interface OrderItem {
  id: string;
  productName: string;
  productType: string;
  quantity: number;
  unit: string;
  comments: string;
}

export default function CommandeMateriel() {
  const { user } = useAuthContext();
  const [orderType, setOrderType] = useState<'patient' | 'institution'>('patient');
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [items, setItems] = useState<OrderItem[]>([{
    id: crypto.randomUUID(),
    productName: '',
    productType: 'consommable',
    quantity: 1,
    unit: 'pièce',
    comments: '',
  }]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  /* ── Patient search ── */
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return PATIENTS;
    const q = searchQuery.toLowerCase();
    return PATIENTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      (p.city && p.city.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectPatient = (p: PatientData) => {
    setPatientId(p.id);
    setPatientName(p.name);
    setSearchQuery(p.name);
    setShowDropdown(false);
  };

  const addItem = () => {
    setItems(prev => [...prev, {
      id: crypto.randomUUID(),
      productName: '',
      productType: 'consommable',
      quantity: 1,
      unit: 'pièce',
      comments: '',
    }]);
  };

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const updateItem = (id: string, field: keyof OrderItem, value: string | number) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleSubmit = async () => {
    const validItems = items.filter(i => i.productName.trim());
    if (validItems.length === 0) return;
    if (orderType === 'patient' && !patientId) return;

    setSubmitting(true);
    try {
      await submitSupplyOrder({
        patientId: orderType === 'institution' ? 'INSTITUTION' : patientId,
        patientName: orderType === 'institution' ? 'Institution' : (patientName || 'Inconnu'),
        employeeId: user?.id || '',
        employeeName: user?.name || '',
        items: validItems.map(i => ({
          productName: i.productName,
          productType: i.productType,
          quantity: i.quantity,
          unit: i.unit,
          comments: i.comments || undefined,
        })),
        notes: notes || undefined,
      });
      setToast('Commande envoyée');
      setItems([{ id: crypto.randomUUID(), productName: '', productType: 'consommable', quantity: 1, unit: 'pièce', comments: '' }]);
      setNotes('');
      setPatientId('');
      setPatientName('');
      setSearchQuery('');
    } catch {
      setToast('Erreur lors de l\'envoi');
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const canSubmit = items.some(i => i.productName.trim()) && (orderType === 'institution' || !!patientId);

  return (
    <div className="cm-container">
      <AnimatePresence>
        {toast && <motion.div className="cm-toast" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>{toast}</motion.div>}
      </AnimatePresence>

      <div className="cm-header">
        <h2 className="cm-title"><Package size={22} /> Commande</h2>
        <div className="cm-order-type">
          <button className={`cm-type-btn ${orderType === 'patient' ? 'active' : ''}`} onClick={() => setOrderType('patient')}>
            <User size={16} /> Pour un patient
          </button>
          <button className={`cm-type-btn ${orderType === 'institution' ? 'active' : ''}`} onClick={() => setOrderType('institution')}>
            <Building2 size={16} /> Pour l'institution
          </button>
        </div>
      </div>

      {/* ── Patient search (only for patient orders) ── */}
      {orderType === 'patient' && (
        <div className="cm-field" ref={searchRef}>
          <label>Patient</label>
          <div className="cm-search-wrap">
            <Search size={15} />
            <input
              type="text"
              placeholder="Rechercher un patient..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
            />
            {searchQuery && (
              <button className="cm-search-clear" onClick={() => { setSearchQuery(''); setPatientId(''); setPatientName(''); }}>
                <X size={14} />
              </button>
            )}
          </div>
          {showDropdown && filteredPatients.length > 0 && (
            <ul className="cm-search-dropdown">
              {filteredPatients.slice(0, 25).map(p => (
                <li key={p.id} onClick={() => selectPatient(p)} className={p.id === patientId ? 'selected' : ''}>
                  <span className="cm-patient-name">{p.name}</span>
                  <span className="cm-patient-detail">{p.city || p.zone || ''}{p.avs ? ` · AVS ${p.avs.slice(0, 4)}...` : ''}</span>
                </li>
              ))}
              {filteredPatients.length > 25 && (
                <li className="cm-search-more">{filteredPatients.length - 25} autres — affinez votre recherche</li>
              )}
            </ul>
          )}
        </div>
      )}

      {/* ── Items ── */}
      <div className="cm-field">
        <label>Produits ({items.length})</label>
        <div className="cm-items-list">
          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div key={item.id} className="cm-item-row" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }}>
                <input type="text" placeholder="Nom du produit" value={item.productName} onChange={e => updateItem(item.id, 'productName', e.target.value)} />
                <select value={item.productType} onChange={e => updateItem(item.id, 'productType', e.target.value)}>
                  {PRODUCT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <input type="number" min="1" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)} className="cm-qty" />
                <select value={item.unit} onChange={e => updateItem(item.id, 'unit', e.target.value)}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <button className="cm-btn-icon" onClick={() => removeItem(item.id)} disabled={items.length === 1}><Trash2 size={16} /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <button className="cm-add-btn" onClick={addItem}><Plus size={16} /> Ajouter un produit</button>
      </div>

      <div className="cm-field">
        <label>Notes / Instructions</label>
        <textarea
          placeholder={orderType === 'patient' ? 'Instructions pour la pharmacie...' : 'Détails pour le fournisseur...'}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
        />
      </div>

      <button className="cm-submit-btn" onClick={handleSubmit} disabled={submitting || !canSubmit}>
        <Send size={16} /> {submitting ? 'Envoi...' : 'Envoyer la commande'}
      </button>
    </div>
  );
}
