import { useState, useMemo } from 'react';
import {
  Package, ClipboardList, Home, FileText, Upload,
  Search, Plus, Trash2, Edit3, CheckCircle2,
  Clock, X, DollarSign, Truck, User, Calendar,
  Download, AlertTriangle, ChevronDown, ChevronRight,
  Building2, Hash, Tag, BarChart3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './MaterielManager.css';

/* ── Types ── */
interface MaterielLiMa {
  id: string;
  codeLiMa: string;
  designation: string;
  quantiteCommandee: number;
  quantiteLivree: number;
  prixUnitaire: number;
  montantRemboursable: number;
  dateCommande: string;
  dateLivraison: string;
  statut: 'en_attente' | 'partiel' | 'livre' | 'rembourse';
  fournisseur: string;
}

interface MaterielRecu {
  id: string;
  designation: string;
  quantite: number;
  dateReception: string;
  fournisseur: string;
  destinataire: string;
  bonLivraison: string;
}

interface MaterielLoue {
  id: string;
  patient: string;
  designation: string;
  dateDebut: string;
  dateFin: string;
  montantMensuel: number;
  statut: 'actif' | 'termine';
  cahierCharge: string;
}

/* ── Mock data ── */
const INIT_LIMA: MaterielLiMa[] = [
  {
    id: 'L1', codeLiMa: '09.01.01.00.1', designation: 'Lit médical électrique 4 fonctions',
    quantiteCommandee: 3, quantiteLivree: 3, prixUnitaire: 1850,
    montantRemboursable: 5550, dateCommande: '2026-03-10', dateLivraison: '2026-03-28',
    statut: 'rembourse', fournisseur: 'MediTech SA',
  },
  {
    id: 'L2', codeLiMa: '09.33.03.00.1', designation: 'Matelas anti-escarres à air',
    quantiteCommandee: 5, quantiteLivree: 3, prixUnitaire: 420,
    montantRemboursable: 1260, dateCommande: '2026-04-02', dateLivraison: '2026-04-15',
    statut: 'partiel', fournisseur: 'Invacare CH',
  },
  {
    id: 'L3', codeLiMa: '04.06.06.00.1', designation: 'Fauteuil roulant confort',
    quantiteCommandee: 2, quantiteLivree: 0, prixUnitaire: 2400,
    montantRemboursable: 0, dateCommande: '2026-05-01', dateLivraison: '',
    statut: 'en_attente', fournisseur: 'OrthoMed GmbH',
  },
  {
    id: 'L4', codeLiMa: '12.24.12.00.1', designation: 'Déambulateur pliant Aluminium',
    quantiteCommandee: 4, quantiteLivree: 4, prixUnitaire: 185,
    montantRemboursable: 740, dateCommande: '2026-02-15', dateLivraison: '2026-02-28',
    statut: 'rembourse', fournisseur: 'Aides&Soins SA',
  },
  {
    id: 'L5', codeLiMa: '15.10.05.00.1', designation: 'Lève-personne mobile électrique',
    quantiteCommandee: 2, quantiteLivree: 2, prixUnitaire: 3900,
    montantRemboursable: 7800, dateCommande: '2026-04-20', dateLivraison: '2026-05-05',
    statut: 'livre', fournisseur: 'MediTech SA',
  },
];

const INIT_RECUS: MaterielRecu[] = [
  { id: 'R1', designation: 'Gants d\'examen nitrile (M)', quantite: 20, dateReception: '2026-05-02', fournisseur: 'MediPro SA', destinataire: 'Étage 1', bonLivraison: 'BL-2026-0421' },
  { id: 'R2', designation: 'Compresses stériles 10x10', quantite: 50, dateReception: '2026-05-06', fournisseur: 'PharmaDistri', destinataire: 'Réserve centrale', bonLivraison: 'BL-2026-0458' },
  { id: 'R3', designation: 'Seringues 10ml Luer-Lock', quantite: 200, dateReception: '2026-05-08', fournisseur: 'B.Braun CH', destinataire: 'Soins ambulatoires', bonLivraison: 'BL-2026-0472' },
  { id: 'R4', designation: 'Alèses absorbantes 60x90', quantite: 80, dateReception: '2026-04-28', fournisseur: 'Hartmann AG', destinataire: 'Étage 2', bonLivraison: 'BL-2026-0401' },
];

const INIT_LOUES: MaterielLoue[] = [
  { id: 'LO1', patient: 'M. Pierre Dubois', designation: 'Lit médical électrique', dateDebut: '2026-03-01', dateFin: '2026-09-01', montantMensuel: 85, statut: 'actif', cahierCharge: 'CH-2026-031' },
  { id: 'LO2', patient: 'Mme. Anne Müller', designation: 'Fauteuil roulant + coussin', dateDebut: '2026-02-15', dateFin: '2026-05-15', montantMensuel: 45, statut: 'termine', cahierCharge: 'CH-2026-018' },
  { id: 'LO3', patient: 'M. Jean-Claude Rochat', designation: 'Matelas anti-escarres', dateDebut: '2026-04-10', dateFin: '2026-10-10', montantMensuel: 35, statut: 'actif', cahierCharge: 'CH-2026-045' },
  { id: 'LO4', patient: 'Mme. Sylvie Blanc', designation: 'Déambulateur 4 roues', dateDebut: '2026-05-01', dateFin: '2026-08-01', montantMensuel: 25, statut: 'actif', cahierCharge: 'CH-2026-052' },
  { id: 'LO5', patient: 'M. Hans Wenger', designation: 'Lève-personne mobile', dateDebut: '2026-01-10', dateFin: '2026-04-10', montantMensuel: 60, statut: 'termine', cahierCharge: 'CH-2026-005' },
];

/* ── Component ── */
interface MaterielManagerProps {
  noLayout?: boolean;
}

const MaterielManager: React.FC<MaterielManagerProps> = ({ noLayout = false }) => {
  const [activeTab, setActiveTab] = useState<'lima' | 'institutionnel'>('lima');
  const [subTab, setSubTab] = useState<'recus' | 'loues'>('recus');

  /* LiMa state */
  const [limaItems, setLimaItems] = useState<MaterielLiMa[]>(INIT_LIMA);
  const [limaSearch, setLimaSearch] = useState('');
  const [limaFilter, setLimaFilter] = useState<string>('tous');
  const [showLimaForm, setShowLimaForm] = useState(false);
  const [editingLima, setEditingLima] = useState<MaterielLiMa | null>(null);
  const [pdfText, setPdfText] = useState('');

  /* Reçus state */
  const [recusItems, setRecusItems] = useState<MaterielRecu[]>(INIT_RECUS);
  const [recusSearch, setRecusSearch] = useState('');
  const [showRecuForm, setShowRecuForm] = useState(false);

  /* Loués state */
  const [louesItems, setLouesItems] = useState<MaterielLoue[]>(INIT_LOUES);
  const [louesSearch, setLouesSearch] = useState('');
  const [showLoueForm, setShowLoueForm] = useState(false);

  /* ── LiMa filtered ── */
  const filteredLima = useMemo(() => {
    return limaItems.filter(item => {
      const matchSearch = !limaSearch ||
        item.designation.toLowerCase().includes(limaSearch.toLowerCase()) ||
        item.codeLiMa.toLowerCase().includes(limaSearch.toLowerCase()) ||
        item.fournisseur.toLowerCase().includes(limaSearch.toLowerCase());
      const matchStatus = limaFilter === 'tous' || item.statut === limaFilter;
      return matchSearch && matchStatus;
    });
  }, [limaItems, limaSearch, limaFilter]);

  /* ── Reçus filtered ── */
  const filteredRecus = useMemo(() => {
    return recusItems.filter(item =>
      !recusSearch ||
      item.designation.toLowerCase().includes(recusSearch.toLowerCase()) ||
      item.fournisseur.toLowerCase().includes(recusSearch.toLowerCase()) ||
      item.destinataire.toLowerCase().includes(recusSearch.toLowerCase())
    );
  }, [recusItems, recusSearch]);

  /* ── Loués filtered ── */
  const filteredLoues = useMemo(() => {
    return louesItems.filter(item =>
      !louesSearch ||
      item.patient.toLowerCase().includes(louesSearch.toLowerCase()) ||
      item.designation.toLowerCase().includes(louesSearch.toLowerCase())
    );
  }, [louesItems, louesSearch]);

  /* ── LiMa stats ── */
  const limaStats = useMemo(() => ({
    total: limaItems.reduce((s, i) => s + i.montantRemboursable, 0),
    enAttente: limaItems.filter(i => i.statut === 'en_attente').length,
    partiel: limaItems.filter(i => i.statut === 'partiel').length,
    rembourse: limaItems.filter(i => i.statut === 'rembourse').length,
    totalCommandes: limaItems.length,
  }), [limaItems]);

  /* ── Loués stats ── */
  const louesStats = useMemo(() => ({
    actifs: louesItems.filter(i => i.statut === 'actif').length,
    revenuMensuel: louesItems.filter(i => i.statut === 'actif').reduce((s, i) => s + i.montantMensuel, 0),
  }), [louesItems]);

  /* ── Helpers ── */
  const getStatutLiMa = (statut: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      en_attente: { label: 'En attente', cls: 'ml-status-attente' },
      partiel: { label: 'Partiel', cls: 'ml-status-partiel' },
      livre: { label: 'Livré', cls: 'ml-status-livre' },
      rembourse: { label: 'Remboursé', cls: 'ml-status-rembourse' },
    };
    return map[statut] || { label: statut, cls: '' };
  };

  const getStatutLoue = (statut: string) => {
    return statut === 'actif'
      ? { label: 'En cours', cls: 'ml-loue-actif' }
      : { label: 'Terminé', cls: 'ml-loue-termine' };
  };

  /* ── Delete ── */
  const deleteLima = (id: string) => setLimaItems(prev => prev.filter(i => i.id !== id));
  const deleteRecu = (id: string) => setRecusItems(prev => prev.filter(i => i.id !== id));
  const deleteLoue = (id: string) => setLouesItems(prev => prev.filter(i => i.id !== id));

  /* ── Parse PDF text ── */
  const handlePdfPaste = () => {
    if (!pdfText.trim()) return;
    const lines = pdfText.trim().split('\n').filter(l => l.trim());
    const newItems: MaterielLiMa[] = [];
    let current: Partial<MaterielLiMa> = {};
    for (const line of lines) {
      const l = line.trim();
      if (l.toLowerCase().includes('code lima') || l.toLowerCase().includes('lima')) {
        const m = l.match(/[\d.]{8,}/);
        if (m) current.codeLiMa = m[0];
      }
      if (l.toLowerCase().includes('désignation') || l.toLowerCase().includes('article')) {
        current.designation = l.replace(/.*?:/, '').trim();
      }
    }
    if (current.codeLiMa && current.designation) {
      newItems.push({
        id: `L${Date.now()}`,
        codeLiMa: current.codeLiMa,
        designation: current.designation,
        quantiteCommandee: 0,
        quantiteLivree: 0,
        prixUnitaire: 0,
        montantRemboursable: 0,
        dateCommande: format(new Date(), 'yyyy-MM-dd'),
        dateLivraison: '',
        statut: 'en_attente',
        fournisseur: '',
      });
    }
    if (newItems.length > 0) {
      setLimaItems(prev => [...prev, ...newItems]);
      setPdfText('');
    }
  };

  /* ── Content ── */
  const content = (
    <div className="ml-app">
      {!noLayout && (
        <header className="ml-header">
          <div className="ml-header-top">
            <div className="ml-title-group">
              <h1 className="ml-main-title">
                <Package size={26} strokeWidth={2.5} />
                Matériel
              </h1>
              <p className="ml-subtitle">Gestion LiMa & Matériels Institutionnels</p>
            </div>
            <div className="ml-header-date">
              <Calendar size={14} />
              {format(new Date(), 'MMMM yyyy', { locale: fr })}
            </div>
          </div>
        </header>
      )}

      {/* ── Main Tabs: LiMa | Institutionnel ── */}
      <div className="ml-main-tabs">
        <button
          className={`ml-main-tab ${activeTab === 'lima' ? 'active' : ''}`}
          onClick={() => setActiveTab('lima')}
        >
          <FileText size={18} />
          <div className="ml-main-tab-text">
            <span>Matériels LiMa</span>
            <small>Commandes & Remboursements</small>
          </div>
        </button>
        <button
          className={`ml-main-tab ${activeTab === 'institutionnel' ? 'active' : ''}`}
          onClick={() => setActiveTab('institutionnel')}
        >
          <Building2 size={18} />
          <div className="ml-main-tab-text">
            <span>Matériels Institutionnels</span>
            <small>Reçus & Loués aux patients</small>
          </div>
        </button>
      </div>

      {/* ── LIMA TAB ── */}
      <AnimatePresence mode="wait">
        {activeTab === 'lima' && (
          <motion.div key="lima" className="ml-tab-content"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            
            {/* Stats */}
            <div className="ml-stats-row">
              <div className="ml-stat">
                <DollarSign size={18} />
                <div>
                  <strong>{limaStats.total.toLocaleString()} CHF</strong>
                  <span>Total remboursable</span>
                </div>
              </div>
              <div className="ml-stat">
                <Package size={18} />
                <div>
                  <strong>{limaStats.totalCommandes}</strong>
                  <span>Commandes</span>
                </div>
              </div>
              <div className="ml-stat warning">
                <Clock size={18} />
                <div>
                  <strong>{limaStats.enAttente + limaStats.partiel}</strong>
                  <span>En cours</span>
                </div>
              </div>
              <div className="ml-stat success">
                <CheckCircle2 size={18} />
                <div>
                  <strong>{limaStats.rembourse}</strong>
                  <span>Remboursées</span>
                </div>
              </div>
            </div>

            {/* PDF Import */}
            <div className="ml-pdf-zone">
              <div className="ml-pdf-header">
                <Upload size={16} />
                <span>Importer depuis un PDF LiMa</span>
              </div>
              <textarea
                className="ml-pdf-textarea"
                placeholder="Collez ici le contenu du PDF (code LiMA, désignation, quantités...)"
                value={pdfText}
                onChange={e => setPdfText(e.target.value)}
                rows={3}
              />
              <div className="ml-pdf-actions">
                <span className="ml-pdf-hint">Copiez le texte depuis votre PDF et collez-le ci-dessus</span>
                <button className="ml-btn ml-btn-primary" onClick={handlePdfPaste} disabled={!pdfText.trim()}>
                  <Upload size={14} /> Analyser et ajouter
                </button>
              </div>
            </div>

            {/* Search + Filter + Add */}
            <div className="ml-toolbar">
              <div className="ml-search-wrap">
                <Search size={16} />
                <input type="text" placeholder="Rechercher code LiMA, désignation..." value={limaSearch} onChange={e => setLimaSearch(e.target.value)} />
                {limaSearch && <button onClick={() => setLimaSearch('')}><X size={14} /></button>}
              </div>
              <div className="ml-filter-chips">
                {([
                  { key: 'tous', label: 'Tous' },
                  { key: 'en_attente', label: 'En attente' },
                  { key: 'partiel', label: 'Partiel' },
                  { key: 'livre', label: 'Livré' },
                  { key: 'rembourse', label: 'Remboursé' },
                ] as const).map(f => (
                  <button key={f.key} className={`ml-chip ${limaFilter === f.key ? 'active' : ''}`} onClick={() => setLimaFilter(f.key)}>
                    {f.label}
                  </button>
                ))}
              </div>
              <button className="ml-btn ml-btn-primary" onClick={() => { setEditingLima(null); setShowLimaForm(true); }}>
                <Plus size={16} /> Nouvelle commande
              </button>
            </div>

            {/* Table */}
            <div className="ml-table-wrap">
              <table className="ml-table">
                <thead>
                  <tr>
                    <th>Code LiMA</th>
                    <th>Désignation</th>
                    <th>Cmd</th>
                    <th>Livré</th>
                    <th>Prix unit.</th>
                    <th>Remboursable</th>
                    <th>Fournisseur</th>
                    <th>Date liv.</th>
                    <th>Statut</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLima.map(item => {
                    const statut = getStatutLiMa(item.statut);
                    return (
                      <tr key={item.id}>
                        <td><span className="ml-code">{item.codeLiMa}</span></td>
                        <td><strong>{item.designation}</strong></td>
                        <td>{item.quantiteCommandee}</td>
                        <td className={item.quantiteLivree < item.quantiteCommandee ? 'ml-warn-text' : 'ml-ok-text'}>
                          {item.quantiteLivree}
                        </td>
                        <td>{item.prixUnitaire.toLocaleString()} CHF</td>
                        <td className="ml-amount">{item.montantRemboursable.toLocaleString()} CHF</td>
                        <td>{item.fournisseur}</td>
                        <td>{item.dateLivraison || '-'}</td>
                        <td><span className={`ml-status-badge ${statut.cls}`}>{statut.label}</span></td>
                        <td>
                          <div className="ml-row-actions">
                            <button className="ml-icon-btn" onClick={() => { setEditingLima(item); setShowLimaForm(true); }} title="Modifier">
                              <Edit3 size={14} />
                            </button>
                            <button className="ml-icon-btn danger" onClick={() => deleteLima(item.id)} title="Supprimer">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredLima.length === 0 && (
                <div className="ml-empty">
                  <Package size={40} strokeWidth={1} />
                  <p>Aucun matériel LiMa trouvé</p>
                </div>
              )}
            </div>

          </motion.div>
        )}

        {/* ── INSTITUTIONNEL TAB ── */}
        {activeTab === 'institutionnel' && (
          <motion.div key="inst" className="ml-tab-content"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

            {/* Sub-tabs */}
            <div className="ml-sub-tabs">
              <button className={`ml-sub-tab ${subTab === 'recus' ? 'active' : ''}`} onClick={() => setSubTab('recus')}>
                <Truck size={16} /> Matériels Reçus
              </button>
              <button className={`ml-sub-tab ${subTab === 'loues' ? 'active' : ''}`} onClick={() => setSubTab('loues')}>
                <User size={16} /> Matériels Loués aux Patients
              </button>
            </div>

            {/* ── RECUS ── */}
            {subTab === 'recus' && (
              <div className="ml-sub-content">
                <div className="ml-toolbar">
                  <div className="ml-search-wrap">
                    <Search size={16} />
                    <input type="text" placeholder="Rechercher..." value={recusSearch} onChange={e => setRecusSearch(e.target.value)} />
                    {recusSearch && <button onClick={() => setRecusSearch('')}><X size={14} /></button>}
                  </div>
                  <button className="ml-btn ml-btn-primary" onClick={() => setShowRecuForm(true)}>
                    <Plus size={16} /> Nouvelle réception
                  </button>
                </div>

                <div className="ml-table-wrap">
                  <table className="ml-table">
                    <thead>
                      <tr>
                        <th>Désignation</th>
                        <th>Qté</th>
                        <th>Date réception</th>
                        <th>Fournisseur</th>
                        <th>Destinataire</th>
                        <th>Bon livraison</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecus.map(item => (
                        <tr key={item.id}>
                          <td><strong>{item.designation}</strong></td>
                          <td>{item.quantite}</td>
                          <td>{item.dateReception}</td>
                          <td>{item.fournisseur}</td>
                          <td>{item.destinataire}</td>
                          <td><span className="ml-code">{item.bonLivraison}</span></td>
                          <td>
                            <button className="ml-icon-btn danger" onClick={() => deleteRecu(item.id)} title="Supprimer">
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredRecus.length === 0 && (
                    <div className="ml-empty">
                      <Truck size={40} strokeWidth={1} />
                      <p>Aucun matériel reçu</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── LOUES ── */}
            {subTab === 'loues' && (
              <div className="ml-sub-content">
                {/* Loués stats */}
                <div className="ml-stats-row ml-stats-compact">
                  <div className="ml-stat">
                    <User size={18} />
                    <div>
                      <strong>{louesStats.actifs}</strong>
                      <span>Locations actives</span>
                    </div>
                  </div>
                  <div className="ml-stat">
                    <DollarSign size={18} />
                    <div>
                      <strong>{louesStats.revenuMensuel.toLocaleString()} CHF</strong>
                      <span>Revenu mensuel</span>
                    </div>
                  </div>
                </div>

                <div className="ml-toolbar">
                  <div className="ml-search-wrap">
                    <Search size={16} />
                    <input type="text" placeholder="Rechercher patient ou matériel..." value={louesSearch} onChange={e => setLouesSearch(e.target.value)} />
                    {louesSearch && <button onClick={() => setLouesSearch('')}><X size={14} /></button>}
                  </div>
                  <button className="ml-btn ml-btn-primary" onClick={() => setShowLoueForm(true)}>
                    <Plus size={16} /> Nouvelle location
                  </button>
                </div>

                <div className="ml-table-wrap">
                  <table className="ml-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Matériel</th>
                        <th>Début</th>
                        <th>Fin</th>
                        <th>Loyer/mois</th>
                        <th>Cahier charge</th>
                        <th>Statut</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLoues.map(item => {
                        const statut = getStatutLoue(item.statut);
                        return (
                          <tr key={item.id}>
                            <td><strong>{item.patient}</strong></td>
                            <td>{item.designation}</td>
                            <td>{item.dateDebut}</td>
                            <td>{item.dateFin}</td>
                            <td className="ml-amount">{item.montantMensuel} CHF</td>
                            <td><span className="ml-code">{item.cahierCharge}</span></td>
                            <td><span className={`ml-status-badge ${statut.cls}`}>{statut.label}</span></td>
                            <td>
                              <button className="ml-icon-btn danger" onClick={() => deleteLoue(item.id)} title="Supprimer">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {filteredLoues.length === 0 && (
                    <div className="ml-empty">
                      <User size={40} strokeWidth={1} />
                      <p>Aucune location enregistrée</p>
                    </div>
                  )}
                </div>
              </div>
            )}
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

export default MaterielManager;
