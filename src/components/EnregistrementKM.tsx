import { useState } from 'react';
import { Car, Save, MapPin } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import { saveKM } from '../services/prestationTrackingService';
import './FieldModals.css';

export default function EnregistrementKM() {
  const { user } = useAuthContext();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [distanceKm, setDistanceKm] = useState('');
  const [comment, setComment] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [records, setRecords] = useState<{ id: string; date: string; distanceKm: number; comment: string }[]>([]);

  const handleSubmit = async () => {
    if (!distanceKm) return;
    setSubmitting(true);
    try {
      await saveKM({
        employeeId: user?.id || '',
        employeeName: user?.name || 'Soignant',
        date: today,
        distanceKm: parseFloat(distanceKm),
        comment,
        patientId: patientId || undefined,
        patientName: patientName || undefined,
      });
      setRecords(prev => [{ id: crypto.randomUUID(), date: today, distanceKm: parseFloat(distanceKm), comment }, ...prev]);
      setToast('Kilométrage enregistré');
      setDistanceKm('');
      setComment('');
    } catch {
      setToast('Erreur réseau — conservé localement');

      const key = `careflow_km_${user?.id || 'staff'}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.unshift({ date: today, distanceKm: parseFloat(distanceKm), comment, timestamp: Date.now() });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="fm-container">
      {toast && <div className="fm-toast">{toast}</div>}
      <div className="fm-form-card">
        <h3 className="fm-title"><Car size={20} /> Enregistrement kilométrique</h3>
        <p className="fm-date">{format(new Date(today), 'EEEE dd MMMM yyyy', { locale: undefined })}</p>
        <div className="fm-row">
          <div className="fm-field">
            <label>Distance (km)</label>
            <input type="number" step="0.1" placeholder="Ex: 12.5" value={distanceKm} onChange={e => setDistanceKm(e.target.value)} />
          </div>
          <div className="fm-field">
            <label>Frais (CHF 0.70/km)</label>
            <div className="fm-computed">{(parseFloat(distanceKm || '0') * 0.7).toFixed(2)} CHF</div>
          </div>
        </div>
        <div className="fm-row">
          <div className="fm-field">
            <label>ID Patient (optionnel)</label>
            <input type="text" placeholder="ID" value={patientId} onChange={e => setPatientId(e.target.value)} />
          </div>
          <div className="fm-field">
            <label>Nom patient</label>
            <input type="text" placeholder="Nom" value={patientName} onChange={e => setPatientName(e.target.value)} />
          </div>
        </div>
        <div className="fm-field">
          <label>Commentaire</label>
          <textarea rows={2} placeholder="Ex: Visite Mme Dupont" value={comment} onChange={e => setComment(e.target.value)} />
        </div>
        <button className="fm-submit" onClick={handleSubmit} disabled={submitting || !distanceKm}>
          <Save size={16} /> Enregistrer
        </button>
      </div>
      {records.length > 0 && (
        <div className="fm-history">
          <h4>Historique récent</h4>
          {records.map(r => (
            <div key={r.id} className="fm-history-item">
              <MapPin size={14} />
              <span>{r.date}</span>
              <strong>{r.distanceKm} km</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
