import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  BarChart3, PieChart, TrendingUp, Users, DollarSign, 
  Calendar, Filter, Download, ArrowUpRight, ArrowDownRight,
  Activity, Users2, FileBarChart, ChevronDown
} from 'lucide-react';
import './Statistics.css';

const Statistics = () => {
  const [activeTab, setActiveTab] = useState('ofs');
  const [period, setPeriod] = useState('Année');

  return (
    <Layout title="Rapports & Statistiques">
      <div className="stats-container">
        
        {/* Global Filter Bar */}
        <div className="stats-filter-bar">
          <div className="period-filters">
            {['Mois', 'Trimestre', 'Semestre', 'Année'].map(p => (
              <button 
                key={p} 
                className={period === p ? 'active' : ''} 
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="filter-actions">
            <button className="secondary-btn"><Filter size={16} /> Filtres avancés</button>
            <button className="primary-btn"><Download size={16} /> Exporter Rapport</button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="stats-nav-tabs">
          <button className={activeTab === 'ofs' ? 'active' : ''} onClick={() => setActiveTab('ofs')}>
            <FileBarChart size={18} /> Rapports OFS
          </button>
          <button className={activeTab === 'finance' ? 'active' : ''} onClick={() => setActiveTab('finance')}>
            <DollarSign size={18} /> Performance Financière
          </button>
          <button className={activeTab === 'admissions' ? 'active' : ''} onClick={() => setActiveTab('admissions')}>
            <Users size={18} /> Flux Patients
          </button>
        </div>

        <div className="stats-content">
          {activeTab === 'ofs' && (
            <div className="ofs-report-view animate-fade-in">
              <div className="ofs-summary-cards">
                <StatCard label="Patients" value="106" sub="49H / 57F" color="blue" />
                <StatCard label="Min. Cat. A (Éval)" value="42'606" sub="710.1 h annuelles" color="green" />
                <StatCard label="Min. Cat. B (Soins)" value="151'596" sub="2'526.6 h annuelles" color="orange" />
                <StatCard label="Min. Cat. C (Base)" value="453'390" sub="7'556.5 h annuelles" color="purple" />
              </div>

              <div className="ofs-detailed-grid">
                <div className="ofs-table-card">
                  <h3>Synthèse par groupe d'âge — 2025</h3>
                  <table className="ofs-data-table">
                    <thead>
                      <tr>
                        <th>Groupe (OFS)</th>
                        <th>H</th>
                        <th>F</th>
                        <th>Total</th>
                        <th>Min. A</th>
                        <th>Min. B</th>
                        <th>Min. C</th>
                        <th>Total Min.</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>20-64 ans</td><td>6</td><td>3</td><td>9</td><td>3'617</td><td>12'871</td><td>38'495</td><td><strong>54'983</strong></td></tr>
                      <tr><td>65-79 ans</td><td>20</td><td>20</td><td>40</td><td>16'078</td><td>57'206</td><td>171'091</td><td><strong>244'375</strong></td></tr>
                      <tr><td>80+ ans</td><td>23</td><td>34</td><td>57</td><td>22'911</td><td>81'519</td><td>243'804</td><td><strong>348'234</strong></td></tr>
                      <tr className="total-row"><td>TOTAL</td><td>49</td><td>57</td><td>106</td><td>42'606</td><td>151'596</td><td>453'390</td><td><strong>647'592</strong></td></tr>
                    </tbody>
                  </table>
                </div>

                <div className="ofs-chart-card">
                   <h3>Répartition A / B / C</h3>
                   <div className="pie-chart-placeholder">
                      <div className="pie-slice a" style={{ '--p': 7 } as any}></div>
                      <div className="pie-slice b" style={{ '--p': 23 } as any}></div>
                      <div className="pie-slice c" style={{ '--p': 70 } as any}></div>
                      <div className="pie-labels">
                        <span><i className="dot a"></i> A = 7%</span>
                        <span><i className="dot b"></i> B = 23%</span>
                        <span><i className="dot c"></i> C = 70%</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="finance-stats-view animate-fade-in">
              <div className="revenue-summary">
                <div className="rev-box">
                  <span>CA LAMal</span>
                  <strong>456'890 CHF</strong>
                  <span className="trend positive"><ArrowUpRight size={14}/> +12%</span>
                </div>
                <div className="rev-box">
                  <span>CA Privé</span>
                  <strong>89'200 CHF</strong>
                  <span className="trend positive"><ArrowUpRight size={14}/> +5%</span>
                </div>
                <div className="rev-box danger">
                  <span>Charges & Frais</span>
                  <strong>312'450 CHF</strong>
                  <span className="trend negative"><ArrowDownRight size={14}/> -2%</span>
                </div>
              </div>

              <div className="finance-chart-section">
                 <h3>Evolution Mensuelle du CA</h3>
                 <div className="bar-chart-v2">
                    {[65, 45, 75, 85, 95, 70, 80, 90, 100, 110, 95, 120].map((val, i) => (
                      <div key={i} className="bar-wrapper">
                        <div className="bar" style={{ height: `${val}%` }}></div>
                        <span>M{i+1}</span>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'admissions' && (
            <div className="admissions-stats-view animate-fade-in">
               <div className="admission-grid">
                  <div className="ad-card">
                    <div className="ad-header">
                      <Users2 size={24} color="#3b82f6" />
                      <h3>Nouvelles Admissions</h3>
                    </div>
                    <div className="ad-value">24</div>
                    <p>+4 par rapport au mois dernier</p>
                  </div>
                  <div className="ad-card">
                    <div className="ad-header">
                      <Archive size={24} color="#ef4444" />
                      <h3>Fin de Contrat</h3>
                    </div>
                    <div className="ad-value">8</div>
                    <p>Motif principal: Retour à domicile autonome</p>
                  </div>
               </div>

               <div className="admission-history-table mt-2">
                 <h3>Derniers mouvements</h3>
                 <table className="stats-simple-table">
                   <thead>
                     <tr><th>Date</th><th>Patient</th><th>Type</th><th>Motif</th></tr>
                   </thead>
                   <tbody>
                     <tr><td>18.04.2026</td><td>Marc Voisin</td><td>Admission</td><td>Sortie Hôpital</td></tr>
                     <tr><td>15.04.2026</td><td>Yvonne Hirschi</td><td>Sortie</td><td>Fin de mandat OPAS</td></tr>
                     <tr><td>12.04.2026</td><td>Emma Bernard</td><td>Admission</td><td>Nouveau dossier privé</td></tr>
                   </tbody>
                 </table>
               </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const StatCard = ({ label, value, sub, color }: any) => (
  <div className={`stat-mini-box ${color}`}>
    <span className="label">{label}</span>
    <strong className="value">{value}</strong>
    <span className="sub">{sub}</span>
  </div>
);

const Archive = ({ size, color }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>
  </svg>
);

export default Statistics;
