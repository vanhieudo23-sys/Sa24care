import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Package, ShoppingCart, ArrowDownCircle, ArrowUpCircle, 
  Search, Plus, History, BarChart3, Settings
} from 'lucide-react';
import './Stocks.css';

const mockInventory = [
  { id: 1, name: 'Gants examen (M)', category: 'Protective', stock: 12, unit: 'Boites', min: 10, price: 12.50 },
  { id: 2, name: 'Pansements stériles 10x10', category: 'Wound Care', stock: 45, unit: 'Unités', min: 50, price: 0.85 },
  { id: 3, name: 'Sérum physiologique 500ml', category: 'Solutions', stock: 8, unit: 'Flacons', min: 5, price: 4.20 },
  { id: 4, name: 'Seringues 5ml', category: 'Injections', stock: 120, unit: 'Unités', min: 100, price: 0.15 },
  { id: 5, name: 'Désinfectant mains 1L', category: 'Hygiene', stock: 3, unit: 'Bouteilles', min: 5, price: 18.90 },
];

const Stocks = () => {
  const [activeView, setActiveView] = useState('inventory');
  const [inventory, setInventory] = useState(mockInventory);
  const [showAdjustModal, setShowAdjustModal] = useState<{ type: 'in' | 'out', item: any } | null>(null);
  const [adjustValue, setAdjustValue] = useState(0);

  const handleAdjustStock = () => {
    if (!showAdjustModal) return;
    const diff = showAdjustModal.type === 'in' ? adjustValue : -adjustValue;
    setInventory(prev => prev.map(item => 
      item.id === showAdjustModal.item.id 
        ? { ...item, stock: Math.max(0, item.stock + diff) }
        : item
    ));
    setShowAdjustModal(null);
    setAdjustValue(0);
  };

  return (
    <Layout title="" showBack>
      <div className="stocks-page cf-page-habit">
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Gestion des Stocks</h1>
            <p className="plan-subtitle">Inventaire & commandes matériel.</p>
          </div>
          
          <div className="cf-pills-nav">
            <button className={`cf-pill-btn ${activeView === 'inventory' ? 'active' : ''}`} onClick={() => setActiveView('inventory')}>
              <Package size={16} /> <span>Inventaire</span>
            </button>
            <button className={`cf-pill-btn ${activeView === 'orders' ? 'active' : ''}`} onClick={() => setActiveView('orders')}>
              <ShoppingCart size={16} /> <span>Commandes</span>
            </button>
            <button className={`cf-pill-btn ${activeView === 'history' ? 'active' : ''}`} onClick={() => setActiveView('history')}>
              <History size={16} /> <span>Historique</span>
            </button>
            <button className={`cf-pill-btn ${activeView === 'stats' ? 'active' : ''}`} onClick={() => setActiveView('stats')}>
              <BarChart3 size={16} /> <span>Stats</span>
            </button>
          </div>
        </header>

        {activeView === 'inventory' && (
          <div className="inventory-view animate-fade-in">
            <div className="inventory-actions">
              <div className="search-bar-v4">
                <Search size={18} />
                <input type="text" placeholder="Rechercher un article..." />
              </div>
              <div className="action-btns" style={{ display: 'flex', gap: '12px' }}>
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowAdjustModal({ type: 'in', item: inventory[0] })}><ArrowUpCircle size={18} /> Entrée</button>
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowAdjustModal({ type: 'out', item: inventory[0] })}><ArrowDownCircle size={18} /> Sortie</button>
                <button className="cf-btn cf-btn-primary"><Plus size={18} /> Nouvel Article</button>
              </div>
            </div>

            <div className="inventory-stats-mini">
              <div className="mini-card alert">
                <strong>{inventory.filter(i => i.stock <= i.min).length}</strong>
                <span>Articles en rupture / seuil bas</span>
              </div>
              <div className="mini-card value">
                <strong>1'450.20 CHF</strong>
                <span>Valeur totale du stock</span>
              </div>
            </div>

            <div className="table-container-stocks">
              <table className="stocks-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Catégorie</th>
                    <th>Niveau de Stock</th>
                    <th>Seuil Min.</th>
                    <th>Prix Unit.</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div className="item-name-cell">
                          <strong>{item.name}</strong>
                          <span>{item.unit}</span>
                        </div>
                      </td>
                      <td><span className="stock-cat-badge">{item.category}</span></td>
                      <td>
                        <div className="stock-level-cell">
                          <span className={item.stock <= item.min ? 'low' : 'ok'}>{item.stock}</span>
                          <div className="stock-progress">
                            <div className="progress-bar" style={{ 
                              width: `${Math.min((item.stock / (item.min * 2)) * 100, 100)}%`,
                              backgroundColor: item.stock <= item.min ? '#ef4444' : '#10b981'
                            }}></div>
                          </div>
                        </div>
                      </td>
                      <td>{item.min}</td>
                      <td>{item.price.toFixed(2)}</td>
                      <td>
                        <div className="stocks-row-actions">
                          <button className="cf-btn-circle cf-btn-sm" onClick={() => setShowAdjustModal({ type: 'in', item })}><ArrowUpCircle size={16} /></button>
                          <button className="cf-btn-circle cf-btn-sm" onClick={() => setShowAdjustModal({ type: 'out', item })}><ArrowDownCircle size={16} /></button>
                          <button className="cf-btn-circle cf-btn-sm"><Settings size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {activeView === 'orders' && (
          <div className="orders-view animate-fade-in">
            <div className="empty-state-stocks">
              <ShoppingCart size={48} />
              <h3>Commandes suggérées</h3>
              <p>Basé sur vos seuils minimaux, les articles suivants doivent être commandés.</p>
              <div className="suggested-order-list" style={{ width: '100%', maxWidth: '400px', margin: '20px 0' }}>
                {inventory.filter(i => i.stock <= i.min).map(i => (
                  <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #f1f5f9' }}>
                    <span>{i.name}</span>
                    <strong>Qté: {i.min * 2 - i.stock}</strong>
                  </div>
                ))}
              </div>
              <button className="cf-btn cf-btn-primary">Générer commande fournisseur</button>
            </div>
          </div>
        )}

        {/* Adjust Stock Modal */}
        {showAdjustModal && (
          <div className="cf-modal-overlay">
            <div className="cf-modal-v4" style={{ maxWidth: '350px' }}>
              <div className="modal-header">
                <h3>{showAdjustModal.type === 'in' ? 'Entrée de Stock' : 'Sortie de Stock'}</h3>
              </div>
              <div className="modal-body">
                <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                  Article: <strong>{showAdjustModal.item.name}</strong><br/>
                  Stock actuel: <strong>{showAdjustModal.item.stock} {showAdjustModal.item.unit}</strong>
                </p>
                <div className="input-group">
                  <label>Quantité ({showAdjustModal.item.unit})</label>
                  <input 
                    type="number" 
                    value={adjustValue} 
                    onChange={(e) => setAdjustValue(parseInt(e.target.value) || 0)}
                    autoFocus
                  />
                </div>
                <div className="modal-actions">
                  <button className="cf-btn-secondary" onClick={() => setShowAdjustModal(null)}>Annuler</button>
                  <button className="cf-btn-primary" onClick={handleAdjustStock}>Confirmer</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Stocks;
