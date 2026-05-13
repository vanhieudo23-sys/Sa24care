import { useState, useMemo } from 'react';
import {
  Package, AlertTriangle, ArrowDownCircle, ArrowUpCircle,
  Search, Plus, X, TrendingUp, History,
  Building2, Phone, Mail, MapPin, Tag, CreditCard, Trash2, Edit3,
  Filter, Boxes, PackageCheck, ShoppingCart, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './GestionStock.css';

/* ── Types (aligned with Prisma schema) ── */
interface StockItem {
  id: string;
  name: string;
  limaCode: string;
  category: string;
  currentQuantity: number;
  unit: string;
  minimumThreshold: number;
  alertThreshold: number;
  reorderQuantity: number;
  unitCost: number;
  supplier: string;
  location: string;
  expiryDate: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired';
  lastRestockDate: string;
  notes: string;
}

interface StockMovement {
  id: string;
  stockId: string;
  stockName: string;
  movementType: 'entree' | 'sortie';
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  reason: string;
  patientName: string;
  employeeName: string;
  date: string;
  supplier: string;
}

interface Supplier {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  iban: string;
  paymentTermsDays: number;
  balanceDue: number;
  isActive: boolean;
}

/* ── Constants ── */
const CATEGORIES = [
  { id: 'all', label: 'Tous' },
  { id: 'consommable_soin', label: 'Consommables soin' },
  { id: 'medicament', label: 'Médicaments' },
  { id: 'protection', label: 'Protection' },
  { id: 'hygiene', label: 'Hygiène' },
  { id: 'pansement', label: 'Pansements' },
  { id: 'injection', label: 'Injections' },
  { id: 'institution', label: 'Institution' },
  { id: 'entretien', label: 'Entretien' },
  { id: 'bureau', label: 'Bureau' },
];

const CATEGORY_LABELS: Record<string, string> = {
  consommable_soin: 'Consommables soin',
  medicament: 'Médicaments',
  protection: 'Protection',
  hygiene: 'Hygiène',
  pansement: 'Pansements',
  injection: 'Injections',
  institution: 'Institution',
  entretien: 'Entretien',
  bureau: 'Bureau',
};

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  in_stock: { label: 'En stock', cls: 'gs-status-ok' },
  low_stock: { label: 'Stock bas', cls: 'gs-status-warn' },
  out_of_stock: { label: 'Rupture', cls: 'gs-status-danger' },
  expired: { label: 'Périmé', cls: 'gs-status-expired' },
};

/* ── Mock Data ── */
const INIT_INVENTORY: StockItem[] = [
  { id: 'S01', name: 'Gants examen nitrile (M)', limaCode: '09.01.01.00.1', category: 'protection', currentQuantity: 12, unit: 'Boîtes', minimumThreshold: 10, alertThreshold: 15, reorderQuantity: 20, unitCost: 12.50, supplier: 'MediPro SA', location: 'Armoire A1', expiryDate: '2027-06-15', status: 'low_stock', lastRestockDate: '2026-04-10', notes: '' },
  { id: 'S02', name: 'Gants examen nitrile (L)', limaCode: '09.01.01.00.2', category: 'protection', currentQuantity: 28, unit: 'Boîtes', minimumThreshold: 10, alertThreshold: 15, reorderQuantity: 20, unitCost: 12.50, supplier: 'MediPro SA', location: 'Armoire A1', expiryDate: '2027-08-20', status: 'in_stock', lastRestockDate: '2026-05-02', notes: '' },
  { id: 'S03', name: 'Pansements stériles 10x10', limaCode: '09.02.01.01.1', category: 'pansement', currentQuantity: 45, unit: 'Unités', minimumThreshold: 50, alertThreshold: 60, reorderQuantity: 100, unitCost: 0.85, supplier: 'PharmaDistri', location: 'Armoire B2', expiryDate: '2028-03-10', status: 'low_stock', lastRestockDate: '2026-03-15', notes: '' },
  { id: 'S04', name: 'Sérum physiologique 500ml', limaCode: '09.03.01.00.1', category: 'consommable_soin', currentQuantity: 8, unit: 'Flacons', minimumThreshold: 5, alertThreshold: 10, reorderQuantity: 15, unitCost: 4.20, supplier: 'PharmaDistri', location: 'Armoire C1', expiryDate: '2026-12-01', status: 'in_stock', lastRestockDate: '2026-04-28', notes: '' },
  { id: 'S05', name: 'Seringues 5ml Luer', limaCode: '09.04.01.00.1', category: 'injection', currentQuantity: 120, unit: 'Unités', minimumThreshold: 100, alertThreshold: 150, reorderQuantity: 200, unitCost: 0.15, supplier: 'MediPro SA', location: 'Armoire C2', expiryDate: '2028-06-30', status: 'in_stock', lastRestockDate: '2026-04-15', notes: '' },
  { id: 'S06', name: 'Désinfectant mains 1L', limaCode: '09.05.01.00.1', category: 'hygiene', currentQuantity: 3, unit: 'Bouteilles', minimumThreshold: 5, alertThreshold: 8, reorderQuantity: 10, unitCost: 18.90, supplier: 'HygoClean', location: 'Armoire D1', expiryDate: '2027-01-15', status: 'out_of_stock', lastRestockDate: '2026-02-20', notes: 'Urgent - commander immédiatement' },
  { id: 'S07', name: 'Compresses stériles 7.5x7.5', limaCode: '09.02.01.02.1', category: 'pansement', currentQuantity: 200, unit: 'Unités', minimumThreshold: 100, alertThreshold: 150, reorderQuantity: 200, unitCost: 0.35, supplier: 'PharmaDistri', location: 'Armoire B1', expiryDate: '2028-01-20', status: 'in_stock', lastRestockDate: '2026-05-01', notes: '' },
  { id: 'S08', name: 'Aiguilles 21G', limaCode: '09.04.02.00.1', category: 'injection', currentQuantity: 85, unit: 'Unités', minimumThreshold: 80, alertThreshold: 120, reorderQuantity: 150, unitCost: 0.10, supplier: 'MediPro SA', location: 'Armoire C2', expiryDate: '2028-09-15', status: 'low_stock', lastRestockDate: '2026-03-28', notes: '' },
  { id: 'S09', name: 'Bandes adhésives 5m', limaCode: '09.02.02.00.1', category: 'pansement', currentQuantity: 32, unit: 'Rouleaux', minimumThreshold: 15, alertThreshold: 25, reorderQuantity: 30, unitCost: 3.50, supplier: 'PharmaDistri', location: 'Armoire B3', expiryDate: '2028-05-10', status: 'in_stock', lastRestockDate: '2026-04-22', notes: '' },
  { id: 'S10', name: 'Sets de perfusion', limaCode: '09.03.02.00.1', category: 'consommable_soin', currentQuantity: 0, unit: 'Unités', minimumThreshold: 10, alertThreshold: 15, reorderQuantity: 20, unitCost: 2.80, supplier: 'PharmaDistri', location: 'Armoire C1', expiryDate: '2027-11-30', status: 'out_of_stock', lastRestockDate: '2026-01-10', notes: 'Rupture fournisseur - délai 2 semaines' },
  { id: 'S11', name: 'Papier absorbant rouleau', limaCode: '09.06.01.00.1', category: 'entretien', currentQuantity: 14, unit: 'Rouleaux', minimumThreshold: 8, alertThreshold: 12, reorderQuantity: 16, unitCost: 4.50, supplier: 'HygoClean', location: 'Local ménage', expiryDate: '', status: 'in_stock', lastRestockDate: '2026-04-18', notes: '' },
  { id: 'S12', name: 'Enveloppes A4', limaCode: '09.07.01.00.1', category: 'bureau', currentQuantity: 250, unit: 'Unités', minimumThreshold: 50, alertThreshold: 100, reorderQuantity: 200, unitCost: 0.08, supplier: 'OfficeSupply', location: 'Bureau admin', expiryDate: '', status: 'in_stock', lastRestockDate: '2026-03-05', notes: '' },
];

const INIT_MOVEMENTS: StockMovement[] = [
  { id: 'M01', stockId: 'S05', stockName: 'Seringues 5ml Luer', movementType: 'entree', quantity: 100, quantityBefore: 20, quantityAfter: 120, reason: 'Commande fournisseur #CMD-042', patientName: '', employeeName: 'Marie Dubois', date: '2026-05-10T09:30:00', supplier: 'MediPro SA' },
  { id: 'M02', stockId: 'S06', stockName: 'Désinfectant mains 1L', movementType: 'sortie', quantity: 2, quantityBefore: 5, quantityAfter: 3, reason: 'Utilisation service - Rez-de-chaussée', patientName: '', employeeName: 'Jean Moreau', date: '2026-05-09T14:15:00', supplier: '' },
  { id: 'M03', stockId: 'S03', stockName: 'Pansements stériles 10x10', movementType: 'sortie', quantity: 5, quantityBefore: 50, quantityAfter: 45, reason: 'Soins patient', patientName: 'Mme. Schmidt', employeeName: 'Sarah Weber', date: '2026-05-09T11:00:00', supplier: '' },
  { id: 'M04', stockId: 'S01', stockName: 'Gants examen nitrile (M)', movementType: 'entree', quantity: 10, quantityBefore: 2, quantityAfter: 12, reason: 'Commande fournisseur #CMD-043', patientName: '', employeeName: 'Marie Dubois', date: '2026-05-08T16:45:00', supplier: 'MediPro SA' },
  { id: 'M05', stockId: 'S07', stockName: 'Compresses stériles 7.5x7.5', movementType: 'entree', quantity: 150, quantityBefore: 50, quantityAfter: 200, reason: 'Commande fournisseur #CMD-041', patientName: '', employeeName: 'Marie Dubois', date: '2026-05-08T10:00:00', supplier: 'PharmaDistri' },
  { id: 'M06', stockId: 'S08', stockName: 'Aiguilles 21G', movementType: 'sortie', quantity: 20, quantityBefore: 105, quantityAfter: 85, reason: 'Soins patient', patientName: 'M. Müller', employeeName: 'Sarah Weber', date: '2026-05-08T09:30:00', supplier: '' },
  { id: 'M07', stockId: 'S04', stockName: 'Sérum physiologique 500ml', movementType: 'sortie', quantity: 2, quantityBefore: 10, quantityAfter: 8, reason: 'Soins patient', patientName: 'Mme. Rossi', employeeName: 'Laura Bianchi', date: '2026-05-07T15:00:00', supplier: '' },
  { id: 'M08', stockId: 'S02', stockName: 'Gants examen nitrile (L)', movementType: 'entree', quantity: 15, quantityBefore: 13, quantityAfter: 28, reason: 'Commande fournisseur #CMD-040', patientName: '', employeeName: 'Marie Dubois', date: '2026-05-07T11:30:00', supplier: 'MediPro SA' },
];

const INIT_SUPPLIERS: Supplier[] = [
  { id: 'F01', name: 'MediPro SA', category: 'Matériel médical', phone: '+41 21 345 67 89', email: 'commandes@medipro.ch', address: 'Rue de la Gare 12', city: '1003 Lausanne', iban: 'CH93 0076 2011 6238 5295 7', paymentTermsDays: 30, balanceDue: 1250.40, isActive: true },
  { id: 'F02', name: 'PharmaDistri', category: 'Pharmacie & Consommables', phone: '+41 22 456 78 90', email: 'info@pharmadistri.ch', address: 'Avenue des Alpes 45', city: '1201 Genève', iban: 'CH56 0483 5012 3456 7100 8', paymentTermsDays: 15, balanceDue: 0, isActive: true },
  { id: 'F03', name: 'HygoClean', category: 'Hygiène & Entretien', phone: '+41 31 567 89 01', email: 'ventes@hygoclean.ch', address: 'Industriestrasse 8', city: '3000 Bern', iban: 'CH12 0023 0234 5678 9001 2', paymentTermsDays: 30, balanceDue: 340.75, isActive: true },
  { id: 'F04', name: 'OfficeSupply', category: 'Bureau', phone: '+41 44 678 90 12', email: 'orders@officesupply.ch', address: 'Bahnhofstrasse 33', city: '8001 Zürich', iban: 'CH78 0070 0110 0060 3720 1', paymentTermsDays: 30, balanceDue: 85.20, isActive: true },
];

/* ── Component ── */
interface Props {
  noLayout?: boolean;
}

const GestionStock = ({ noLayout }: Props) => {
  const [activeTab, setActiveTab] = useState('inventaire');
  const [inventory] = useState<StockItem[]>(INIT_INVENTORY);
  const [movements] = useState<StockMovement[]>(INIT_MOVEMENTS);
  const [suppliers] = useState<Supplier[]>(INIT_SUPPLIERS);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState<{ mode: 'add' | 'edit' | 'adjust' | null; item?: StockItem; adjustType?: 'entree' | 'sortie' }>({ mode: null });
  const [formData, setFormData] = useState<Partial<StockItem>>({});
  const [adjustQty, setAdjustQty] = useState(0);

  /* ── Derived data ── */
  const stats = useMemo(() => {
    const totalItems = inventory.length;
    const lowStockCount = inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock').length;
    const outOfStockCount = inventory.filter(i => i.status === 'out_of_stock').length;
    const expiredCount = inventory.filter(i => i.status === 'expired').length;
    const totalValue = inventory.reduce((sum, i) => sum + i.currentQuantity * i.unitCost, 0);
    return { totalItems, lowStockCount, outOfStockCount, expiredCount, totalValue };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    return inventory.filter(i => {
      const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.limaCode.toLowerCase().includes(search.toLowerCase()) ||
        i.supplier.toLowerCase().includes(search.toLowerCase());
      const matchesCat = catFilter === 'all' || i.category === catFilter;
      const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [inventory, search, catFilter, statusFilter]);

  const alertItems = useMemo(() => {
    return inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock');
  }, [inventory]);

  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      const matchesSearch = m.stockName.toLowerCase().includes(search.toLowerCase()) ||
        m.reason.toLowerCase().includes(search.toLowerCase()) ||
        m.employeeName.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [movements, search]);

  /* ── Handlers ── */
  const openAddModal = () => {
    setFormData({
      name: '', limaCode: '', category: 'consommable_soin', currentQuantity: 0,
      unit: 'Unités', minimumThreshold: 0, alertThreshold: 0, reorderQuantity: 0,
      unitCost: 0, supplier: '', location: '', expiryDate: '', status: 'in_stock',
      lastRestockDate: '', notes: '',
    });
    setShowModal({ mode: 'add' });
  };

  const openEditModal = (item: StockItem) => {
    setFormData({ ...item });
    setShowModal({ mode: 'edit', item });
  };

  const openAdjustModal = (item: StockItem, adjustType: 'entree' | 'sortie') => {
    setAdjustQty(0);
    setShowModal({ mode: 'adjust', item, adjustType });
  };

  const closeModal = () => {
    setShowModal({ mode: null });
    setFormData({});
    setAdjustQty(0);
  };

  const handleSaveItem = () => {
    // In a real app, this would call the API
    closeModal();
  };

  const handleDeleteItem = (item: StockItem) => {
    if (!window.confirm(`Supprimer définitivement "${item.name}" ?`)) return;
    // In a real app, this would call the API
  };

  const formatDateTime = (d: string) => {
    if (!d) return '—';
    try { return format(new Date(d), 'dd MMM yyyy HH:mm', { locale: fr }); } catch { return d; }
  };

  const formatCurrency = (val: number) => {
    return `${val.toFixed(2)} CHF`;
  };

  /* ── Navigation Sub-tabs ── */
  const subTabs = [
    { id: 'inventaire', label: 'Inventaire', icon: Boxes },
    { id: 'mouvements', label: 'Mouvements', icon: History },
    { id: 'fournisseurs', label: 'Fournisseurs', icon: Building2 },
    { id: 'alertes', label: 'Alertes', icon: AlertTriangle, badge: alertItems.length },
  ];

  return (
    <div className={`gs-app ${noLayout ? 'gs-no-layout' : ''}`}>
      {/* ── Stats Row ── */}
      <div className="gs-stats-row">
        <div className="gs-stat">
          <div className="gs-stat-icon"><Package size={20} /></div>
          <div>
            <strong>{stats.totalItems}</strong>
            <span>Articles en stock</span>
          </div>
        </div>
        <div className="gs-stat warning">
          <div className="gs-stat-icon"><AlertTriangle size={20} /></div>
          <div>
            <strong>{stats.lowStockCount}</strong>
            <span>Articles en alerte {stats.outOfStockCount > 0 && `(dont ${stats.outOfStockCount} en rupture)`}</span>
          </div>
        </div>
        <div className="gs-stat success">
          <div className="gs-stat-icon"><CreditCard size={20} /></div>
          <div>
            <strong>{formatCurrency(stats.totalValue)}</strong>
            <span>Valeur totale estimée</span>
          </div>
        </div>
        <div className="gs-stat">
          <div className="gs-stat-icon"><TrendingUp size={20} /></div>
          <div>
            <strong>{movements.length}</strong>
            <span>Mouvements récents (30j)</span>
          </div>
        </div>
      </div>

      {/* ── Sub-tabs + Actions ── */}
      <div className="gs-toolbar-header">
        <div className="gs-sub-tabs">
          {subTabs.map(tab => (
            <button
              key={tab.id}
              className={`gs-sub-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.id); setSearch(''); setCatFilter('all'); setStatusFilter('all'); }}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
              {tab.badge && tab.badge > 0 && (
                <span className="gs-badge">{tab.badge}</span>
              )}
            </button>
          ))}
        </div>
        <div className="gs-toolbar-actions">
          {activeTab === 'inventaire' && (
            <button className="gs-btn gs-btn-primary" onClick={openAddModal}>
              <Plus size={16} /> Nouvel article
            </button>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* ═══ INVENTAIRE ═══ */}
          {activeTab === 'inventaire' && (
            <div className="gs-tab-content">
              {/* Search + Filters */}
              <div className="gs-toolbar">
                <div className="gs-search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Rechercher article, code LiMa, fournisseur..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && (
                    <button onClick={() => setSearch('')}><X size={14} /></button>
                  )}
                </div>
                <div className="gs-filter-chips">
                  {CATEGORIES.map(c => (
                    <button
                      key={c.id}
                      className={`gs-chip ${catFilter === c.id ? 'active' : ''}`}
                      onClick={() => setCatFilter(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status quick filter */}
              <div className="gs-status-filter-row">
                <Filter size={14} />
                {[
                  { id: 'all', label: 'Tous les statuts' },
                  { id: 'in_stock', label: 'En stock' },
                  { id: 'low_stock', label: 'Stock bas' },
                  { id: 'out_of_stock', label: 'Rupture' },
                ].map(s => (
                  <button
                    key={s.id}
                    className={`gs-status-chip ${statusFilter === s.id ? 'active' : ''}`}
                    onClick={() => setStatusFilter(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Table */}
              <div className="gs-table-wrap">
                <table className="gs-table">
                  <thead>
                    <tr>
                      <th>Article</th>
                      <th>Code LiMa</th>
                      <th>Catégorie</th>
                      <th>Qté</th>
                      <th>Niveau</th>
                      <th>Coût unit.</th>
                      <th>Valeur</th>
                      <th>Localisation</th>
                      <th>Statut</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.length === 0 ? (
                      <tr>
                        <td colSpan={10}>
                          <div className="gs-empty">
                            <Package size={36} />
                            <p>Aucun article trouvé</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredInventory.map(item => {
                        const ratio = item.minimumThreshold > 0
                          ? Math.min((item.currentQuantity / item.minimumThreshold) * 100, 100)
                          : item.currentQuantity > 0 ? 100 : 0;
                        const barColor = item.status === 'out_of_stock' ? '#ef4444'
                          : item.status === 'low_stock' ? '#f59e0b'
                          : '#10b981';
                        return (
                          <tr key={item.id}>
                            <td>
                              <div className="gs-item-name">
                                <strong>{item.name}</strong>
                                <span>{item.unit}</span>
                              </div>
                            </td>
                            <td><span className="gs-code">{item.limaCode}</span></td>
                            <td><span className="gs-cat-badge">{CATEGORY_LABELS[item.category] || item.category}</span></td>
                            <td className="gs-qty-cell">
                              <span className={item.status === 'out_of_stock' ? 'gs-text-danger' : item.status === 'low_stock' ? 'gs-text-warn' : ''}>
                                {item.currentQuantity}
                              </span>
                            </td>
                            <td>
                              <div className="gs-level-bar-wrap">
                                <div className="gs-level-bar" style={{ width: `${ratio}%`, backgroundColor: barColor }} />
                              </div>
                              <span className="gs-min-label">min: {item.minimumThreshold}</span>
                            </td>
                            <td className="gs-mono">{item.unitCost > 0 ? `${item.unitCost.toFixed(2)}` : '—'}</td>
                            <td className="gs-mono gs-amount">
                              {item.currentQuantity > 0 && item.unitCost > 0
                                ? formatCurrency(item.currentQuantity * item.unitCost)
                                : '—'}
                            </td>
                            <td>{item.location || '—'}</td>
                            <td>
                              <span className={`gs-status-badge ${STATUS_BADGES[item.status]?.cls || ''}`}>
                                {STATUS_BADGES[item.status]?.label || item.status}
                              </span>
                            </td>
                            <td>
                              <div className="gs-row-actions">
                                <button className="gs-icon-btn" title="Entrée stock" onClick={() => openAdjustModal(item, 'entree')}>
                                  <ArrowDownCircle size={15} />
                                </button>
                                <button className="gs-icon-btn" title="Sortie stock" onClick={() => openAdjustModal(item, 'sortie')}>
                                  <ArrowUpCircle size={15} />
                                </button>
                                <button className="gs-icon-btn" title="Modifier" onClick={() => openEditModal(item)}>
                                  <Edit3 size={15} />
                                </button>
                                <button className="gs-icon-btn danger" title="Supprimer" onClick={() => handleDeleteItem(item)}>
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredInventory.length > 0 && (
                <div className="gs-table-footer">
                  <span>{filteredInventory.length} article{filteredInventory.length > 1 ? 's' : ''} affiché{filteredInventory.length > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          )}

          {/* ═══ MOUVEMENTS ═══ */}
          {activeTab === 'mouvements' && (
            <div className="gs-tab-content">
              <div className="gs-toolbar">
                <div className="gs-search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Rechercher par article, raison, employé..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && <button onClick={() => setSearch('')}><X size={14} /></button>}
                </div>
              </div>

              <div className="gs-table-wrap">
                <table className="gs-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Article</th>
                      <th>Type</th>
                      <th>Qté</th>
                      <th>Avant → Après</th>
                      <th>Motif</th>
                      <th>Employé</th>
                      <th>Patient / Fournisseur</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMovements.length === 0 ? (
                      <tr>
                        <td colSpan={8}>
                          <div className="gs-empty">
                            <History size={36} />
                            <p>Aucun mouvement trouvé</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredMovements.map(m => (
                        <tr key={m.id}>
                          <td className="gs-mono gs-date-cell">{formatDateTime(m.date)}</td>
                          <td><strong>{m.stockName}</strong></td>
                          <td>
                            <span className={`gs-movement-badge ${m.movementType === 'entree' ? 'gs-mv-in' : 'gs-mv-out'}`}>
                              {m.movementType === 'entree' ? <><ArrowDownCircle size={12} /> Entrée</> : <><ArrowUpCircle size={12} /> Sortie</>}
                            </span>
                          </td>
                          <td className={`gs-mono gs-fw-bold ${m.movementType === 'entree' ? 'gs-text-success' : 'gs-text-danger'}`}>
                            {m.movementType === 'entree' ? '+' : '−'}{m.quantity}
                          </td>
                          <td className="gs-mono gs-text-muted">{m.quantityBefore} → {m.quantityAfter}</td>
                          <td>{m.reason}</td>
                          <td>{m.employeeName}</td>
                          <td>{m.patientName || m.supplier || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {filteredMovements.length > 0 && (
                <div className="gs-table-footer">
                  <span>{filteredMovements.length} mouvement{filteredMovements.length > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          )}

          {/* ═══ FOURNISSEURS ═══ */}
          {activeTab === 'fournisseurs' && (
            <div className="gs-tab-content">
              <div className="gs-toolbar">
                <div className="gs-search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Rechercher fournisseur..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && <button onClick={() => setSearch('')}><X size={14} /></button>}
                </div>
              </div>

              <div className="gs-supplier-grid">
                {suppliers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase())).map(s => (
                  <div key={s.id} className={`gs-supplier-card ${!s.isActive ? 'gs-inactive' : ''}`}>
                    <div className="gs-supplier-header">
                      <div className="gs-supplier-avatar">
                        <Building2 size={20} />
                      </div>
                      <div>
                        <h4>{s.name}</h4>
                        <span className="gs-supplier-cat">{s.category}</span>
                      </div>
                    </div>
                    <div className="gs-supplier-body">
                      <div className="gs-supplier-info">
                        <Phone size={13} /> <span>{s.phone}</span>
                      </div>
                      <div className="gs-supplier-info">
                        <Mail size={13} /> <span>{s.email}</span>
                      </div>
                      <div className="gs-supplier-info">
                        <MapPin size={13} /> <span>{s.address}, {s.city}</span>
                      </div>
                      <div className="gs-supplier-info">
                        <Tag size={13} /> <span className="gs-mono">IBAN: {s.iban}</span>
                      </div>
                    </div>
                    <div className="gs-supplier-footer">
                      <div>
                        <span className="gs-supplier-label">Paiement</span>
                        <strong>{s.paymentTermsDays} jours</strong>
                      </div>
                      <div>
                        <span className="gs-supplier-label">Solde dû</span>
                        <strong className={s.balanceDue > 0 ? 'gs-text-warn' : 'gs-text-success'}>{formatCurrency(s.balanceDue)}</strong>
                      </div>
                      <div>
                        <span className="gs-supplier-label">Statut</span>
                        <span className={`gs-supplier-status ${s.isActive ? 'gs-active' : 'gs-inactive-label'}`}>
                          {s.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                      <button className="gs-icon-btn">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══ ALERTES ═══ */}
          {activeTab === 'alertes' && (
            <div className="gs-tab-content">
              {alertItems.length === 0 ? (
                <div className="gs-empty-state">
                  <PackageCheck size={48} />
                  <h3>Aucune alerte</h3>
                  <p>Tous les articles sont au-dessus de leur seuil minimum.</p>
                </div>
              ) : (
                <>
                  <div className="gs-alert-summary">
                    <div className="gs-alert-count critical">
                      <strong>{stats.outOfStockCount}</strong>
                      <span>En rupture</span>
                    </div>
                    <div className="gs-alert-count warning">
                      <strong>{stats.lowStockCount - stats.outOfStockCount}</strong>
                      <span>Sous le seuil</span>
                    </div>
                    <div className="gs-alert-count info">
                      <strong>{formatCurrency(alertItems.reduce((sum, i) => sum + Math.max(0, (i.reorderQuantity - i.currentQuantity)) * i.unitCost, 0))}</strong>
                      <span>Coût réappro. estimé</span>
                    </div>
                  </div>

                  <div className="gs-table-wrap">
                    <table className="gs-table">
                      <thead>
                        <tr>
                          <th>Article</th>
                          <th>Niveau actuel</th>
                          <th>Seuil min.</th>
                          <th>Qté à commander</th>
                          <th>Coût estimé</th>
                          <th>Fournisseur</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {alertItems.map(item => {
                          const toOrder = Math.max(0, item.reorderQuantity - item.currentQuantity);
                          const estimatedCost = toOrder * item.unitCost;
                          return (
                            <tr key={item.id}>
                              <td>
                                <div className="gs-item-name">
                                  <strong>{item.name}</strong>
                                  <span>{item.limaCode}</span>
                                </div>
                              </td>
                              <td>
                                <span className={`gs-alert-qty ${item.status === 'out_of_stock' ? 'gs-text-danger' : 'gs-text-warn'}`}>
                                  {item.currentQuantity} {item.unit}
                                </span>
                              </td>
                              <td>{item.minimumThreshold} {item.unit}</td>
                              <td className="gs-fw-bold">{toOrder} {item.unit}</td>
                              <td className="gs-mono gs-amount">{formatCurrency(estimatedCost)}</td>
                              <td>{item.supplier}</td>
                              <td>
                                <button className="gs-btn gs-btn-sm gs-btn-warn">
                                  <ShoppingCart size={14} /> Commander
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ═══ MODAL: Ajout/Modification article ═══ */}
      {showModal.mode === 'add' || showModal.mode === 'edit' ? (
        <div className="cf-modal-overlay" onClick={closeModal}>
          <div className="cf-modal-v4" style={{ maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{showModal.mode === 'add' ? 'Nouvel article' : 'Modifier l\'article'}</h3>
              <button className="gs-icon-btn" onClick={closeModal}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="gs-form-grid">
                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                  <label>Nom de l'article *</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ex: Gants examen nitrile (M)"
                  />
                </div>
                <div className="input-group">
                  <label>Code LiMa</label>
                  <input
                    type="text"
                    value={formData.limaCode || ''}
                    onChange={e => setFormData({ ...formData, limaCode: e.target.value })}
                    placeholder="09.01.01.00.1"
                  />
                </div>
                <div className="input-group">
                  <label>Catégorie</label>
                  <select
                    value={formData.category || 'consommable_soin'}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Quantité actuelle</label>
                  <input
                    type="number"
                    value={formData.currentQuantity ?? ''}
                    onChange={e => setFormData({ ...formData, currentQuantity: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="input-group">
                  <label>Unité</label>
                  <input
                    type="text"
                    value={formData.unit || ''}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="Boîtes, Unités, Flacons..."
                  />
                </div>
                <div className="input-group">
                  <label>Seuil minimum</label>
                  <input
                    type="number"
                    value={formData.minimumThreshold ?? ''}
                    onChange={e => setFormData({ ...formData, minimumThreshold: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="input-group">
                  <label>Seuil d'alerte</label>
                  <input
                    type="number"
                    value={formData.alertThreshold ?? ''}
                    onChange={e => setFormData({ ...formData, alertThreshold: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="input-group">
                  <label>Qté réappro.</label>
                  <input
                    type="number"
                    value={formData.reorderQuantity ?? ''}
                    onChange={e => setFormData({ ...formData, reorderQuantity: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="input-group">
                  <label>Coût unitaire (CHF)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.unitCost ?? ''}
                    onChange={e => setFormData({ ...formData, unitCost: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="input-group">
                  <label>Fournisseur</label>
                  <input
                    type="text"
                    value={formData.supplier || ''}
                    onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="ex: MediPro SA"
                  />
                </div>
                <div className="input-group">
                  <label>Localisation</label>
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    placeholder="ex: Armoire A1"
                  />
                </div>
                <div className="input-group">
                  <label>Date d'expiration</label>
                  <input
                    type="date"
                    value={formData.expiryDate || ''}
                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                  <label>Notes</label>
                  <textarea
                    className="cf-textarea-v4"
                    rows={2}
                    value={formData.notes || ''}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Notes internes..."
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button className="cf-btn-secondary" onClick={closeModal}>Annuler</button>
                <button className="cf-btn-primary" onClick={handleSaveItem}>
                  {showModal.mode === 'add' ? 'Créer l\'article' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ═══ MODAL: Ajustement stock ═══ */}
      {showModal.mode === 'adjust' && showModal.item && (
        <div className="cf-modal-overlay" onClick={closeModal}>
          <div className="cf-modal-v4" style={{ maxWidth: '380px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{showModal.adjustType === 'entree' ? 'Entrée de stock' : 'Sortie de stock'}</h3>
              <button className="gs-icon-btn" onClick={closeModal}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="gs-adjust-preview">
                <strong>{showModal.item.name}</strong>
                <div className="gs-adjust-current">
                  <span className="gs-text-muted">Stock actuel :</span>
                  <strong>{showModal.item.currentQuantity} {showModal.item.unit}</strong>
                </div>
                {showModal.adjustType === 'entree' && adjustQty > 0 && (
                  <div className="gs-adjust-after">
                    <span>Après entrée :</span>
                    <strong className="gs-text-success">{showModal.item.currentQuantity + adjustQty} {showModal.item.unit}</strong>
                  </div>
                )}
                {showModal.adjustType === 'sortie' && adjustQty > 0 && (
                  <div className="gs-adjust-after">
                    <span>Après sortie :</span>
                    <strong className="gs-text-danger">{Math.max(0, showModal.item.currentQuantity - adjustQty)} {showModal.item.unit}</strong>
                  </div>
                )}
              </div>
              <div className="input-group">
                <label>Quantité ({showModal.item.unit})</label>
                <input
                  type="number"
                  value={adjustQty || ''}
                  onChange={e => setAdjustQty(parseInt(e.target.value) || 0)}
                  min={0}
                  max={showModal.adjustType === 'sortie' ? showModal.item.currentQuantity : undefined}
                  autoFocus
                  placeholder="0"
                />
              </div>
              <div className="modal-actions">
                <button className="cf-btn-secondary" onClick={closeModal}>Annuler</button>
                <button
                  className={`cf-btn-primary ${showModal.adjustType === 'sortie' ? 'gs-btn-danger' : ''}`}
                  disabled={adjustQty <= 0}
                  onClick={closeModal}
                >
                  Confirmer {showModal.adjustType === 'entree' ? 'l\'entrée' : 'la sortie'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionStock;
