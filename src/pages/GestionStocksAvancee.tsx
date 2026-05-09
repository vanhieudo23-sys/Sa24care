import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import {
  Package, AlertTriangle, Plus, Search,
  RotateCcw, X, TrendingDown, CheckCircle2
} from 'lucide-react';
import './GestionStocksAvancee.css';

interface StockItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minStock: number;
}

const CATEGORIES = ['Tous', 'Protection', 'Injections', 'Pansements', 'Hygiene', 'Solutions'];

const mockItems: StockItem[] = [
  { id: 1, name: 'Gants examen (M)', category: 'Protection', quantity: 8, unit: 'Boites', minStock: 10 },
];

const getStatus = (quantity: number, minStock: number) => {
  if (quantity === 0) return 'critical';
  if (quantity <= minStock) return 'warning';
  return 'ok';
};

interface GestionStocksAvanceeProps {
  noLayout?: boolean;
}

const GestionStocksAvancee: React.FC<GestionStocksAvanceeProps> = ({ noLayout = false }) => {
  const [items, setItems] = useState<StockItem[]>(mockItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchCat = activeCategory === 'Tous' || item.category === activeCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [items, searchQuery, activeCategory]);

  const content = (
    <div className="gsa-container cf-page-habit">
        {!noLayout && (
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Gestion de Stock</h1>
            <p className="plan-subtitle">Inventaire & Réapprovisionnement.</p>
          </div>
          <div className="cf-pills-nav">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`cf-pill-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </header>
        )}

        <div className="gsa-table-container cf-glass-card">
           <table className="gsa-table">
              <thead>
                 <tr>
                    <th>Article</th>
                    <th>Stock actuel</th>
                    <th>Statut</th>
                 </tr>
              </thead>
              <tbody>
                 {filteredItems.map(item => (
                   <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity} {item.unit}</td>
                      <td>{getStatus(item.quantity, item.minStock)}</td>
                   </tr>
                 ))}
              </tbody>
           </table>
        </div>
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="Stocks Avancés">
      {content}
    </Layout>
  );
};

export default GestionStocksAvancee;
