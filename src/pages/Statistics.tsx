import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  BarChart3, PieChart, TrendingUp, Users, DollarSign, 
  Calendar, Filter, Download, ArrowUpRight, ArrowDownRight,
  Activity, FileBarChart, ChevronDown, Sparkles
} from 'lucide-react';
import './Statistics.css';

const Statistics = () => {
  const [activeTab, setActiveTab] = useState('ofs');
  const [period, setPeriod] = useState('2026');

  return (
    <Layout title="Rapports & Statistiques">
      <div className="cf-stats-view">
        
        <header className="stats-header-v4">
           <div className="header-left">
              <h1>Tableau de Bord Décisionnel <span className="p-count">{period}</span></h1>
              <p>Indicateurs de performance, rapports OFS et flux patients</p>
           </div>
           <div className="header-actions">
              <button className="stats-action-btn outline"><Calendar size={18} /> Période</button>
              <button className="stats-action-btn primary"><Download size={18} /> Rapport Annuel PDF</button>
           </div>
        </header>

        <nav className="stats-tabs-v4">
           <button className={activeTab === 'ofs' ? 'active' : ''} onClick={() => setActiveTab('ofs')}><FileBarChart size={18}/> Statistiques OFS</button>
           <button className={activeTab === 'finance' ? 'active' : ''} onClick={() => setActiveTab('finance')}><DollarSign size={18}/> Rentabilité</button>
           <button className={activeTab === 'flux' ? 'active' : ''} onClick={() => setActiveTab('flux')}><Activity size={18}/> Flux Patients</button>
        </nav>

        <div className="stats-content-v4">
           {activeTab === 'ofs' && (
              <div className="ofs-view-v4 animate-fade-in">
                 <div className="ofs-summary-v4">
                    <div className="ofs-stat-card blue">
                       <span>Total Patients</span>
                       <strong>106</strong>
                       <small>49H / 57F</small>
                    </div>
                    <div className="ofs-stat-card green">
                       <span>Minutes Cat. A</span>
                       <strong>42'606</strong>
                       <small>Evaluation & Conseils</small>
                    </div>
                    <div className="ofs-stat-card orange">
                       <span>Minutes Cat. B</span>
                       <strong>151'596</strong>
                       <small>Soins Techniques</small>
                    </div>
                    <div className="ofs-stat-card purple">
                       <span>Minutes Cat. C</span>
                       <strong>453'390</strong>
                       <small>Soins de Base</small>
                    </div>
                 </div>

                 <div className="ofs-main-grid-v4">
                    <div className="ofs-table-box-v4">
                       <h3>Synthèse par groupe d'âge — {period}</h3>
                       <table className="cf-table small">
                          <thead>
                             <tr>
                                <th>Groupe d'âge</th>
                                <th>Total Patients</th>
                                <th>Min. A</th>
                                <th>Min. B</th>
                                <th>Min. C</th>
                                <th>Total Min.</th>
                             </tr>
                          </thead>
                          <tbody>
                             <tr><td>20-64 ans</td><td>9</td><td>3'617</td><td>12'871</td><td>38'495</td><td><strong>54'983</strong></td></tr>
                             <tr><td>65-79 ans</td><td>40</td><td>16'078</td><td>57'206</td><td>171'091</td><td><strong>244'375</strong></td></tr>
                             <tr><td>80+ ans</td><td>57</td><td>22'911</td><td>81'519</td><td>243'804</td><td><strong>348'234</strong></td></tr>
                             <tr className="total-row"><td>TOTAL</td><td>106</td><td>42'606</td><td>151'596</td><td>453'390</td><td><strong>647'592</strong></td></tr>
                          </tbody>
                       </table>
                    </div>
                    <div className="ofs-chart-box-v4">
                       <h3>Répartition du temps de soins</h3>
                       <div className="ofs-chart-placeholder">
                          {/* Simulated Donut Chart */}
                          <div className="donut-v4">
                             <div className="donut-center">
                                <strong>647k</strong>
                                <small>Minutes totales</small>
                             </div>
                          </div>
                          <div className="chart-legend-v4">
                             <div className="cl-item"><span className="dot a"></span> Domaine A (7%)</div>
                             <div className="cl-item"><span className="dot b"></span> Domaine B (23%)</div>
                             <div className="cl-item"><span className="dot c"></span> Domaine C (70%)</div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeTab === 'finance' && (
              <div className="finance-view-v4 animate-fade-in">
                 <div className="finance-top-v4">
                    <div className="f-card-v4">
                       <div className="fc-header"><span>Chiffre d'Affaires</span><ArrowUpRight size={18} className="text-green"/></div>
                       <strong>546'090.00 <small>CHF</small></strong>
                    </div>
                    <div className="f-card-v4">
                       <div className="fc-header"><span>Coût de la main d'œuvre</span><ArrowUpRight size={18} className="text-red"/></div>
                       <strong>312'450.00 <small>CHF</small></strong>
                    </div>
                    <div className="f-card-v4">
                       <div className="fc-header"><span>Marge Opérationnelle</span><ArrowDownRight size={18} className="text-green"/></div>
                       <strong>233'640.00 <small>CHF</small></strong>
                    </div>
                 </div>

                 <div className="finance-chart-v4">
                    <h3>Progression Mensuelle des Revenus</h3>
                    <div className="bar-chart-v4">
                       {[40, 55, 45, 70, 85, 60, 75, 90, 80, 95, 100, 110].map((v, i) => (
                          <div key={i} className="bar-group-v4">
                             <div className="bar-v4" style={{ height: `${v}%` }}></div>
                             <span>M{i+1}</span>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
           )}
        </div>

        <div className="stats-ai-footer">
           <div className="ai-insight-card">
              <Sparkles size={24} className="text-amber" />
              <div className="ai-text">
                 <strong>Analyse Prédictive IA</strong>
                 <p>La tendance actuelle suggère une augmentation de 15% des admissions pour le trimestre prochain. Une planification prévisionnelle de 2 nouveaux collaborateurs (équivalent 1.5 EPT) est recommandée pour maintenir la qualité des soins.</p>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
};

export default Statistics;
