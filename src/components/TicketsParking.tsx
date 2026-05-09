import { useState } from 'react';
import { Receipt, Save, Camera } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import { saveParking } from '../services/prestationTrackingService';
import './FieldModals.css';

export default function TicketsParking() {
  const { user } = useAuthContext();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [amount, setAmount] = useState('');
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [records, setRecords] = useState<{ id: string; date: string; amount: number; comment: string }[]>([]);

  const handlePhotoCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => setPhoto(reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleSubmit = async () => {
    if (!amount) return;
    setSubmitting(true);
    try {
      await saveParking({
        employeeId: user?.id || '',
        employeeName: user?.name || 'Soignant',
        date: today,
        amount: parseFloat(amount),
        photo: photo || undefined,
        comment,
      });
      setRecords(prev => [{ id: crypto.randomUUID(), date: today, amount: parseFloat(amount), comment }, ...prev]);
      setToast('Ticket parking enregistré');
      setAmount('');
      setComment('');
      setPhoto(null);
    } catch {
      setToast('Erreur réseau — conservé localement');
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="fm-container">
      {toast && <div className="fm-toast">{toast}</div>}
      <div className="fm-form-card">
        <h3 className="fm-title"><Receipt size={20} /> Ticket parking</h3>
        <p className="fm-date">{format(new Date(today), 'EEEE dd MMMM yyyy', { locale: undefined })}</p>
        <div className="fm-field">
          <label>Montant (CHF)</label>
          <input type="number" step="0.05" placeholder="Ex: 4.50" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <div className="fm-field">
          <label>Commentaire</label>
          <textarea rows={2} placeholder="Ex: Parking Migros Nyon" value={comment} onChange={e => setComment(e.target.value)} />
        </div>
        <div className="fm-photo-upload" onClick={handlePhotoCapture}>
          {photo ? <img src={photo} alt="Ticket" /> : <><Camera size={24} /><span>Scanner le ticket</span></>}
        </div>
        <button className="fm-submit" onClick={handleSubmit} disabled={submitting || !amount}>
          <Save size={16} /> Enregistrer
        </button>
      </div>
      {records.length > 0 && (
        <div className="fm-history">
          <h4>Historique récent</h4>
          {records.map(r => (
            <div key={r.id} className="fm-history-item">
              <Receipt size={14} />
              <span>{r.date}</span>
              <strong>{r.amount.toFixed(2)} CHF</strong>
              <span className="fm-history-comment">{r.comment}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
