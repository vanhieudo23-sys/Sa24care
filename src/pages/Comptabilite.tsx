import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  Book, PieChart, TrendingUp, ArrowUpCircle, 
  Search, FileText, Download, Zap, CheckCircle, 
  Landmark, Users, Plus, 
  BarChart3, LayoutDashboard, Settings2, Shield
} from 'lucide-react';
import './Comptabilite.css';

const Comptabilite = () => {
  const [activeTab, setActiveTab] = useState('transactions');
  const [activeReportTab, setActiveReportTab] = useState('pl');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [plData, setPlData] = useState<any>(null);
  const [budget, setBudget] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccountingData();
  }, []);

  const fetchAccountingData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      const [accRes, plRes, budRes] = await Promise.all([
        fetch('http://localhost:5000/api/accounting/accounts', { headers }),
        fetch('http://localhost:5000/api/accounting/reports/pl', { headers }),
        fetch('http://localhost:5000/api/accounting/budget', { headers })
      ]);

      if (!accRes.ok || !plRes.ok || !budRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const accData = await accRes.json();
      const plData = await plRes.json();
      const budData = await budRes.json();

      setAccounts(accData);
      setPlData(plData);
      setBudget(budData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Comptabilité & Finances">
      <div className="accounting-page">
        {/* Navigation Tabs (Screenshot style) */}
        <div className="acc-tabs-v3">
           <button className={activeTab === 'transactions' ? 'active' : ''} onClick={() => setActiveTab('transactions')}><LayoutDashboard size={18}/> Transactions</button>
           <button className={activeTab === 'rapports' ? 'active' : ''} onClick={() => setActiveTab('rapports')}><BarChart3 size={18}/> Rapports</button>
           <button className={activeTab === 'budget' ? 'active' : ''} onClick={() => setActiveTab('budget')}><PieChart size={18}/> Budget</button>
           <button className={activeTab === 'bilan' ? 'active' : ''} onClick={() => setActiveTab('bilan')}><Landmark size={18}/> Bilan</button>
           <button className={activeTab === 'plan' ? 'active' : ''} onClick={() => setActiveTab('plan')}><Book size={18}/> Plan comptable</button>
           <button className={activeTab === 'fournisseurs' ? 'active' : ''} onClick={() => setActiveTab('fournisseurs')}><Users size={18}/> Fournisseurs</button>
           <button className={activeTab === 'rapprochement' ? 'active' : ''} onClick={() => setActiveTab('rapprochement')}><Settings2 size={18}/> Rapprochement</button>
           <button className={activeTab === 'infos' ? 'active' : ''} onClick={() => setActiveTab('infos')}><Shield size={18}/> Normes légales</button>
        </div>

        <div className="acc-period-selector">
           <div className="period-btns">
              <button className="p-btn active">Mois courant</button>
              <button className="p-btn">Mois précédent</button>
              <button className="p-btn">3 derniers mois</button>
              <button className="p-btn">Année courante</button>
              <button className="p-btn">Personnalisé</button>
           </div>
           <button className="export-csv-btn"><Download size={16}/> Export CSV</button>
        </div>

        <div className="acc-content-v3">
          {activeTab === 'transactions' && (
            <div className="acc-view animate-fade-in">
              <div className="summary-cards-v3">
                 <div className="s-card-v3 entries">
                    <span>Total entrées</span>
                    <strong>{plData?.income?.toFixed(2) || '0.00'} CHF</strong>
                 </div>
                 <div className="s-card-v3 exits">
                    <span>Total sorties</span>
                    <strong>{plData?.expenses?.toFixed(2) || '0.00'} CHF</strong>
                 </div>
                 <div className="s-card-v3 net">
                    <span>Résultat net</span>
                    <strong>{plData?.netResult?.toFixed(2) || '0.00'} CHF</strong>
                 </div>
              </div>

              <div className="acc-table-toolbar">
                 <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Rechercher..." />
                 </div>
                 <div className="filter-group">
                    <select className="acc-select"><option>Tous les types</option></select>
                    <select className="acc-select"><option>Tous segments</option></select>
                    <button className="icon-btn-v3"><FileText size={18}/></button>
                    <button className="ai-entry-btn"><Zap size={16}/> Saisie IA</button>
                    <button className="new-entry-btn"><Plus size={18}/> Nouvelle</button>
                 </div>
              </div>

              <div className="empty-state-v3">
                 <ArrowUpCircle size={48} color="#e2e8f0" />
                 <p>Aucune transaction trouvée pour cette période</p>
              </div>
            </div>
          )}

          {activeTab === 'rapports' && (
             <div className="acc-view animate-fade-in">
                <div className="report-sub-tabs">
                   <button className={activeReportTab === 'pl' ? 'active' : ''} onClick={() => setActiveReportTab('pl')}>Compte de résultat</button>
                   <button className={activeReportTab === 'journal' ? 'active' : ''} onClick={() => setActiveReportTab('journal')}>Journal</button>
                   <button className={activeReportTab === 'tva' ? 'active' : ''} onClick={() => setActiveReportTab('tva')}>TVA</button>
                   <button className={activeReportTab === 'graphs' ? 'active' : ''} onClick={() => setActiveReportTab('graphs')}>Graphiques</button>
                </div>

                <div className="report-content-v3">
                   <div className="report-stats-grid">
                      <div className="r-stat-box products">
                         <div className="rs-title"><TrendingUp size={16}/> Total produits</div>
                         <div className="rs-value">{plData?.income?.toFixed(2) || '0.00'} CHF</div>
                      </div>
                      <div className="r-stat-box charges">
                         <div className="rs-title"><TrendingUp size={16} className="flip-v"/> Total charges</div>
                         <div className="rs-value">{plData?.expenses?.toFixed(2) || '0.00'} CHF</div>
                      </div>
                      <div className="r-stat-box result">
                         <div className="rs-title"><CheckCircle size={16}/> Bénéfice</div>
                         <div className="rs-value">{plData?.netResult?.toFixed(2) || '0.00'} CHF</div>
                      </div>
                   </div>

                   <div className="report-details-v3">
                      <div className="detail-section">
                         <h4><TrendingUp size={18}/> Produits (Entrées)</h4>
                         <div className="detail-row total">
                            <span>TOTAL PRODUITS</span>
                            <strong>{plData?.income?.toFixed(2)} CHF</strong>
                         </div>
                      </div>
                      <div className="detail-section mt-2">
                         <h4><TrendingUp size={18} className="flip-v"/> Charges (Dépenses & Salaires)</h4>
                         <div className="detail-row">
                            <span>Salaires bruts (Mars 2026)</span>
                            <strong>{plData?.details?.salaries?.toFixed(2)} CHF</strong>
                         </div>
                         <div className="detail-row">
                            <span>Autres charges fixes</span>
                            <strong>{plData?.details?.other?.toFixed(2)} CHF</strong>
                         </div>
                         <div className="detail-row total">
                            <span>TOTAL CHARGES</span>
                            <strong>{plData?.expenses?.toFixed(2)} CHF</strong>
                         </div>
                      </div>
                      <div className="net-result-banner">
                         <span>RÉSULTAT NET (Bénéfice)</span>
                         <strong>{plData?.netResult?.toFixed(2)} CHF</strong>
                      </div>
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'plan' && (
             <div className="acc-view animate-fade-in">
                <div className="acc-table-toolbar">
                   <div className="search-box">
                      <Search size={18} />
                      <input type="text" placeholder="Rechercher un compte..." />
                   </div>
                   <button className="new-entry-btn"><Plus size={18}/> Nouveau compte</button>
                </div>

                <div className="plan-classes mt-2">
                   {[1, 2, 3, 4, 5, 6].map(cls => (
                      <div key={cls} className="plan-class-v3">
                         <div className="class-header-v3">
                            Classe {cls} — {
                               cls === 1 ? 'Actifs circulants' :
                               cls === 2 ? 'Actifs immobilisés' :
                               cls === 3 ? 'Produits' :
                               cls === 4 ? 'Charges matières' :
                               cls === 5 ? 'Charges de personnel' :
                               'Autres charges'
                            }
                            <span className="acc-count">{accounts.filter(a => a.class === cls.toString()).length} comptes</span>
                         </div>
                         <div className="class-accounts">
                            {accounts.filter(a => a.class === cls.toString()).map(acc => (
                               <div key={acc.id} className="acc-row-v3">
                                  <div className="acc-id">{acc.accountNumber}</div>
                                  <div className="acc-name">{acc.name}</div>
                                  <div className="acc-type-badge">{acc.type}</div>
                                  <div className="acc-actions">
                                     <button className="icon-btn-v3"><FileText size={14}/></button>
                                     <button className="icon-btn-v3"><Plus size={14}/></button>
                                  </div>
                               </div>
                            ))}
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Comptabilite;
