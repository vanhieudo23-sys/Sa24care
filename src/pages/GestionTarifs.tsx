import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import {
  Tag, Edit3, Check, X, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './GestionTarifs.css';

interface Tarif {
  code: string;
  prestation: string;
  tarif: number;
  unite: string;
  categorie: string;
}

const mockTarifs: Tarif[] = [
  { code:'SL-001',prestation:'Soins de base LAMal (par heure)',tarif:79.80,unite:'h',categorie:'Soins LAMal' },
  { code:'SL-002',prestation:'Soins aigus et de transition',tarif:96.50,unite:'h',categorie:'Soins LAMal' },
  { code:'SL-003',prestation:'Physiothérapie à domicile',tarif:72.00,unite:'h',categorie:'Soins LAMal' },
  { code:'SL-004',prestation:'Psychiatrie à domicile',tarif:135.00,unite:'h',categorie:'Soins LAMal' },
  { code:'SL-005',prestation:'Soins palliatifs spécialisés',tarif:112.50,unite:'h',categorie:'Soins LAMal' },
  { code:'MN-001',prestation:'Aide ménagère (forfait mensuel)',tarif:980.00,unite:'forfait',categorie:'Ménage' },
  { code:'MN-002',prestation:'Repas à domicile (par livraison)',tarif:22.50,unite:'forfait',categorie:'Ménage' },
  { code:'TR-001',prestation:'Transport médical (course)',tarif:65.00,unite:'forfait',categorie:'Transport' },
  { code:'TR-002',prestation:'Transport assis (par km)',tarif:2.80,unite:'forfait',categorie:'Transport' },
  { code:'AD-001',prestation:'Frais de dossier administratif',tarif:120.00,unite:'forfait',categorie:'Administration' },
  { code:'AD-002',prestation:'Rapport médical détaillé',tarif:180.00,unite:'forfait',categorie:'Administration' },
  { code:'EV-001',prestation:'Évaluation initiale complète',tarif:450.00,unite:'forfait',categorie:'Évaluation' },
];

const categories = ['Toutes','Soins LAMal','Ménage','Transport','Administration','Évaluation'];

const catClass: Record<string,string> = {
  'Soins LAMal':'cat-soins','Ménage':'cat-menage','Transport':'cat-transport',
  'Administration':'cat-admin','Évaluation':'cat-eval',
};

const GestionTarifs = () => {
  const [tarifs, setTarifs] = useState<Tarif[]>(mockTarifs);
  const [filterCategory, setFilterCategory] = useState('Toutes');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const filtered = useMemo(() =>
    tarifs.filter(t => filterCategory === 'Toutes' || t.categorie === filterCategory)
  , [tarifs, filterCategory]);

  const startEdit = (code: string, val: number) => {
    setEditingCode(code);
    setEditValue(val.toString());
  };

  const saveEdit = () => {
    if (editingCode) {
      const val = parseFloat(editValue);
      if (!isNaN(val) && val > 0) {
        setTarifs(prev => prev.map(t => t.code === editingCode ? { ...t, tarif: val } : t));
      }
    }
    setEditingCode(null);
    setEditValue('');
  };

  const cancelEdit = () => { setEditingCode(null); setEditValue(''); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') cancelEdit();
  };

  const topBar = (
    <div className="gt-topbar">
      {categories.map(cat => (
        <button
          key={cat}
          className={`gt-chip ${filterCategory === cat ? 'gt-chip-active' : ''}`}
          onClick={() => setFilterCategory(cat)}
        >
          {cat}
        </button>
      ))}
      <div className="gt-topbar-spacer" />
      <button className="gt-btn-add">
        <Plus size={13} /> Ajouter tarif
      </button>
    </div>
  );

  return (
    <Layout title="Gestion des Tarifs" extraHeaderContent={topBar}>
      <div className="gt-container">
        <div className="gt-stats">
          <div className="gt-stat"><span>Nombre</span><strong>{tarifs.length}</strong></div>
          <div className="gt-stat"><span>Moyenne</span><strong>{(tarifs.reduce((a,t)=>a+t.tarif,0)/tarifs.length).toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></strong></div>
          <div className="gt-stat"><span>Maximum</span><strong>{Math.max(...tarifs.map(t=>t.tarif)).toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></strong></div>
        </div>

        <div className="gt-table-wrap">
          <table className="gt-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Prestation</th>
                <th className="right">Tarif</th>
                <th>Unité</th>
                <th>Catégorie</th>
                <th style={{ width: 60 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.code} className="gt-row">
                  <td><span className="gt-code">{t.code}</span></td>
                  <td><strong>{t.prestation}</strong></td>
                  <td className="right">
                    {editingCode === t.code ? (
                      <input
                        type="number"
                        className="gt-edit-input"
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        step="0.01"
                        min="0"
                        autoFocus
                      />
                    ) : (
                      <span className="gt-price">{t.tarif.toLocaleString('fr-CH',{minimumFractionDigits:2})} <small>CHF</small></span>
                    )}
                  </td>
                  <td><span className="gt-unit">{t.unite === 'h' ? 'par heure' : 'forfait'}</span></td>
                  <td><span className={`gt-cat ${catClass[t.categorie]||''}`}>{t.categorie}</span></td>
                  <td>
                    {editingCode === t.code ? (
                      <div className="gt-editing">
                        <button className="gt-edit-save" onClick={saveEdit}><Check size={14} /></button>
                        <button className="gt-edit-cancel" onClick={cancelEdit}><X size={14} /></button>
                      </div>
                    ) : (
                      <button className="gt-edit-btn" onClick={() => startEdit(t.code, t.tarif)}><Edit3 size={13} /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="gt-no-results">Aucun tarif trouvé</div>}
        </div>
      </div>
    </Layout>
  );
};

export default GestionTarifs;
