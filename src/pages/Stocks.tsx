import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Package, ShoppingCart, AlertTriangle, ArrowDownCircle, ArrowUpCircle, 
  Search, Filter, Plus, FileText, History, BarChart3, Settings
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

  return (
    <Layout title="Gestion des Stocks & Consommables">
      <div className="stocks-page">
        <div className="stocks-tabs">
          <button className={activeView === 'inventory' ? 'active' : ''} onClick={() => setActiveView('inventory')}>
            <Package size={18} /> Inventaire
          </button>
          <button className={activeView === 'orders' ? 'active' : ''} onClick={() => setActiveView('orders')}>
            <ShoppingCart size={18} /> Commandes
          </button>
          <button className={activeView === 'history' ? 'active' : ''} onClick={() => setActiveView('history')}>
            <History size={18} /> Historique Mvts
          </button>
          <button className={activeView === 'stats' ? 'active' : ''} onClick={() => setActiveView('stats')}>
            <BarChart3 size={18} /> Statistiques
          </button>
        </div>

        {activeView === 'inventory' && (
          <div className="inventory-view animate-fade-in">
            <div className="inventory-actions">
              <div className="search-box-stocks">
                <Search size={18} />
                <input type="text" placeholder="Rechercher un article..." />
              </div>
              <div className="action-btns">
                <button className="secondary-btn"><ArrowUpCircle size={18} /> Entrée</button>
                <button className="secondary-btn"><ArrowDownCircle size={18} /> Sortie</button>
                <button className="primary-btn"><Plus size={18} /> Nouvel Article</button>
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
                          <button className="icon-btn"><FileText size={16} /></button>
                          <button className="icon-btn"><Settings size={16} /></button>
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
              <h3>Aucune commande en cours</h3>
              <p>Générez automatiquement une liste de courses basée sur vos seuils minimaux.</p>
              <button className="primary-btn">Générer commande suggérée</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Stocks;
