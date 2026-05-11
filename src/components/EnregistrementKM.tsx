import { useState } from 'react';
import { Car, Save, MapPin, Receipt, History, User } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { saveKM } from '../services/prestationTrackingService';
import './EnregistrementKM.css';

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
      setToast('Kilométrage enregistré avec succès');
      setDistanceKm('');
      setComment('');
      setPatientId('');
      setPatientName('');
    } catch {
      setToast('Erreur réseau — Sauvegarde locale effectuée');
      const key = `sa24care_km_${user?.id || 'staff'}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.unshift({ date: today, distanceKm: parseFloat(distanceKm), comment, timestamp: Date.now() });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const computedAmount = (parseFloat(distanceKm || '0') * 0.7).toFixed(2);

  return (
    <div className="km-wrapper">
      {toast && <div className="cm-toast">{toast}</div>}
      
      <div className="km-card">
        <header className="km-header">
          <h3 className="km-title">
            <Car size={32} className="text-primary" /> 
            <span>Déplacement Professionnel</span>
          </h3>
          <span className="km-date-badge">
            {format(new Date(), 'EEEE dd MMMM yyyy', { locale: fr })}
          </span>
        </header>

        <div className="km-form">
          <div className="km-form-grid">
            <div className="km-field">
              <label>Distance Parcourue (km)</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="number" 
                  step="0.1" 
                  placeholder="0.0" 
                  value={distanceKm} 
                  onChange={e => setDistanceKm(e.target.value)} 
                />
                <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: 'var(--text-muted)' }}>KM</span>
              </div>
            </div>
            
            <div className="km-field">
              <label>Indemnité Prévue (CHF)</label>
              <div className="km-computed-value">
                <Receipt size={18} style={{ marginRight: '8px' }} />
                {computedAmount} CHF
              </div>
            </div>

            <div className="km-field">
              <label>ID Patient <span style={{ opacity: 0.5 }}>(Facultatif)</span></label>
              <input 
                type="text" 
                placeholder="Ex: P123" 
                value={patientId} 
                onChange={e => setPatientId(e.target.value)} 
              />
            </div>

            <div className="km-field">
              <label>Nom du Patient <span style={{ opacity: 0.5 }}>(Facultatif)</span></label>
              <input 
                type="text" 
                placeholder="Nom complet" 
                value={patientName} 
                onChange={e => setPatientName(e.target.value)} 
              />
            </div>

            <div className="km-field full">
              <label>Commentaire / Destination</label>
              <textarea 
                rows={3} 
                placeholder="Indiquez l'objet du déplacement ou la destination..." 
                value={comment} 
                onChange={e => setComment(e.target.value)} 
              />
            </div>
          </div>

          <button className="km-submit-btn" onClick={handleSubmit} disabled={submitting || !distanceKm}>
            <Save size={20} />
            <span>{submitting ? 'Enregistrement...' : 'Enregistrer le trajet'}</span>
          </button>
        </div>
      </div>

      {records.length > 0 && (
        <div className="km-history-section">
          <h4 className="km-history-title">
            <History size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Trajets récents
          </h4>
          <div className="km-history-list">
            {records.map(r => (
              <div key={r.id} className="km-history-card">
                <div className="km-hist-left">
                  <div className="km-hist-icon">
                    <MapPin size={18} className="text-primary" />
                  </div>
                  <div>
                    <div className="km-hist-dist">{r.distanceKm} km</div>
                    <div className="km-hist-date">{r.comment || 'Sans commentaire'}</div>
                  </div>
                </div>
                <div className="km-hist-money">
                  +{(r.distanceKm * 0.7).toFixed(2)} CHF
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
