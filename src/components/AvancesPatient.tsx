import { useState, useMemo, useRef, useEffect } from 'react';
import { DollarSign, Save, Camera, Search, X, Scan, Loader2 } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { saveAdvance } from '../services/prestationTrackingService';
import { PATIENTS } from '../data/patients';
import type { PatientData } from '../data/patients';
import './FieldModals.css';

const CATEGORIES = ['pharmacie', 'alimentation', 'transport', 'divers', 'vêtements', 'médical'];

export default function AvancesPatient() {
  const { user } = useAuthContext();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState('divers');
  const [photo, setPhoto] = useState<string | null>(null);
  const [commentaires, setCommentaires] = useState('');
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

  /* ── Ticket photo + OCR ── */
  const [ocrLoading, setOcrLoading] = useState(false);

  const extractAmountFromText = (text: string): string | null => {
    const patterns = [
      /total\s*(?:CHF|Fr\.?|en\s+CHF)?\s*:?\s*(\d+[.,]\d{2})/i,
      /(?:CHF|Fr\.?)\s*(\d+[.,]\d{2})/i,
      /montant\s*:?\s*(\d+[.,]\d{2})/i,
      /summe\s*:?\s*(\d+[.,]\d{2})/i,
      /(\d+[.,]\d{2})\s*(?:CHF|Fr\.?)/i,
      /total\s*(\d+[.,]\d{2})/i,
      /(\d+[.,]\d{2})/g,
    ];

    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches) {
        const val = pattern.global
          ? matches.map(m => m.replace(/[^\d.,]/g, '')).find(m => parseFloat(m.replace(',', '.')) > 0)
          : matches[1] || matches[0];
        if (val) {
          const cleaned = val.replace(/[^\d.,]/g, '').replace(',', '.');
          const num = parseFloat(cleaned);
          if (num > 0 && num < 100000) return num.toFixed(2);
        }
      }
    }
    return null;
  };

  const runOCR = async (imageDataUrl: string) => {
    setOcrLoading(true);
    try {
      const Tesseract = (await import('tesseract.js')).default;
      const { data } = await Tesseract.recognize(imageDataUrl, 'eng+fra', {
        logger: () => {},
      });
      const extracted = extractAmountFromText(data.text);
      if (extracted) {
        setMontant(extracted);
        setToast(`Montant détecté : ${extracted} CHF`);
        setTimeout(() => setToast(null), 3000);
      } else {
        setToast('Aucun montant détecté — saisissez-le manuellement');
        setTimeout(() => setToast(null), 3000);
      }
    } catch {
      setToast('Erreur lors de la lecture du ticket');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setOcrLoading(false);
    }
  };

  const handlePhotoCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          setPhoto(dataUrl);
          runOCR(dataUrl);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const clearPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhoto(null);
  };

  const handleSubmit = async () => {
    if (!patientId || !montant) return;
    setSubmitting(true);
    try {
      await saveAdvance({
        employeeId: user?.id || '',
        patientId,
        patientName: patientName || 'Inconnu',
        date: today,
        categorie,
        montant: parseFloat(montant),
        ticketPhotoUrl: photo || undefined,
        commentaires: commentaires || undefined,
      });
      setToast('Avance enregistrée');
      setPatientId('');
      setPatientName('');
      setMontant('');
      setCommentaires('');
      setPhoto(null);
      setSearchQuery('');
    } catch {
      setToast('Erreur réseau — conservé localement');
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="fm-container">
      {toast && <div className={`fm-toast ${toast.includes('détecté') ? 'fm-toast-success' : ''}`}>{toast}</div>}
      <div className="fm-form-card">
        <h3 className="fm-title"><DollarSign size={20} /> Avance argent patient</h3>
        <p className="fm-date">{format(new Date(today), 'EEEE dd MMMM yyyy', { locale: fr })}</p>

        {/* ── Patient search ── */}
        <div className="fm-field" ref={searchRef}>
          <label>Patient</label>
          <div className="fm-search-wrap">
            <Search size={16} className="fm-search-icon" />
            <input
              type="text"
              placeholder="Rechercher un patient..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              className="fm-search-input"
            />
            {searchQuery && (
              <button className="fm-search-clear" onClick={() => { setSearchQuery(''); setPatientId(''); setPatientName(''); }}>
                <X size={14} />
              </button>
            )}
          </div>
          {showDropdown && filteredPatients.length > 0 && (
            <ul className="fm-search-dropdown">
              {filteredPatients.slice(0, 30).map(p => (
                <li key={p.id} onClick={() => selectPatient(p)} className={p.id === patientId ? 'selected' : ''}>
                  <span className="fm-patient-name">{p.name}</span>
                  <span className="fm-patient-detail">{p.city || p.zone || ''}{p.avs ? ` · ${p.avs.slice(0, 4)}...` : ''}</span>
                </li>
              ))}
              {filteredPatients.length > 30 && (
                <li className="fm-search-more">{filteredPatients.length - 30} autres patients — affinez votre recherche</li>
              )}
            </ul>
          )}
        </div>

        {/* ── Hidden ID (auto-filled from search) ── */}
        {patientId && (
          <div className="fm-field fm-field-compact">
            <label>ID Patient</label>
            <input type="text" value={patientId} disabled className="fm-input-disabled" />
          </div>
        )}

        {/* ── Montant + Catégorie ── */}
        <div className="fm-row">
          <div className="fm-field">
            <label>Montant (CHF)</label>
            <input type="number" step="0.05" placeholder="Ex: 25.00" value={montant} onChange={e => setMontant(e.target.value)} />
          </div>
          <div className="fm-field">
            <label>Catégorie</label>
            <select value={categorie} onChange={e => setCategorie(e.target.value)} className="fm-select">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* ── Commentaires ── */}
        <div className="fm-field">
          <label>Commentaires</label>
          <textarea rows={2} placeholder="Détails de la dépense..." value={commentaires} onChange={e => setCommentaires(e.target.value)} />
        </div>

        {/* ── Ticket photo ── */}
        <div className="fm-field">
          <label>Justificatif (ticket)</label>
          <div className={`fm-photo-upload ${photo ? 'has-photo' : ''}`} onClick={handlePhotoCapture}>
            {ocrLoading ? (
              <div className="fm-ocr-loading">
                <Loader2 size={24} className="fm-spinner" />
                <span>Lecture du ticket...</span>
              </div>
            ) : photo ? (
              <div className="fm-photo-preview-wrap">
                <img src={photo} alt="Justificatif" />
                <button className="fm-photo-remove" onClick={clearPhoto}><X size={16} /></button>
                <button className="fm-photo-rescan" onClick={(e) => { e.stopPropagation(); handlePhotoCapture(); }}>
                  <Scan size={14} /> Relire
                </button>
              </div>
            ) : (
              <><Camera size={24} /><span>Scanner le ticket</span></>
            )}
          </div>
        </div>

        <button className="fm-submit" onClick={handleSubmit} disabled={submitting || !patientId || !montant}>
          <Save size={16} /> Enregistrer
        </button>
      </div>
    </div>
  );
}
