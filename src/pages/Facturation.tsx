import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { 
  FileText, Clock, 
  Plus, DollarSign, Calendar, Coffee, Car, User,
  ShieldCheck, X, PieChart, BarChart3,
  Search, Check, Wallet, Users, ChevronRight, TrendingUp, Info
} from 'lucide-react';
import { getInvoices, getAvances, getDaycare } from '../services/billingService';
import './Facturation.css';

const Facturation = () => {
  const [activeTab, setActiveTab] = useState('analytique');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [avances, setAvances] = useState<any[]>([]);
  const [daycare, setDaycare] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    setLoading(true);
    try {
      const [invData, avData, dcData] = await Promise.all([
        getInvoices(),
        getAvances(),
        getDaycare()
      ]);

      setInvoices(invData || []);
      setAvances(avData || []);
      setDaycare(dcData || []);
    } catch (err) {
      console.error('Facturation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalRevenue = () => {
    return invoices.reduce((sum, inv) => sum + inv.amount, 0);
  };

  return (
    <Layout title="Facturation & Tarification">
      <div className="billing-page-v3 animate-fade-in">
        
        <div className="billing-banner-v3 glass">
           <div className="banner-icon"><Info size={24}/></div>
           <div className="banner-text">
              <strong>Tarification cantonale — Participation aux soins 65+ :</strong>
              <p>Canton de Berne : 15.35 CHF/jour | Jura & Moutier : 5.00 CHF/jour. 
              Le tarif est appliqué dynamiquement selon la localisation du patient.</p>
           </div>
        </div>

        <div className="billing-header-v3">
           <div className="date-nav glass">
              <button className="nav-btn"><ChevronRight size={20} style={{ transform: 'rotate(180deg)' }}/></button>
              <span className="current-month">Avril 2026</span>
              <button className="nav-btn"><ChevronRight size={20}/></button>
           </div>
           <div className="period-btns glass">
              <button className="secondary-btn active">Mensuel</button>
              <button className="secondary-btn">Trimestriel</button>
              <button className="secondary-btn">Annuel</button>
           </div>
        </div>

        <div className="stats-grid-v3">
           <SmallStatCard icon={DollarSign} label="Participation 65+" value="24 patients" subValue="720.00 CHF" color="var(--accent-color)" />
           <SmallStatCard icon={ShieldCheck} label="Ménages validés" value="156 presta." subValue="312.0 h" color="var(--primary-color)" />
           <SmallStatCard icon={Users} label="Accompagnements" value="42 presta." subValue="84.5 h" color="var(--info)" />
           <SmallStatCard icon={Car} label="Transports" value="89 courses" subValue="1'240.00 CHF" color="var(--accent-color)" />
           <SmallStatCard icon={X} label="Interv. Annulées" value="12" subValue="-450.00 CHF" color="var(--danger)" />
        </div>

        <div className="billing-tabs-v3 glass">
           <TabBtn id="analytique" label="Analytique" icon={BarChart3} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="participation" label="Participation 65+" icon={ShieldCheck} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="menages" label="Ménages" icon={Users} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="transport" label="Transport" icon={Car} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="foyer" label="Foyer de Jour" icon={Coffee} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="avances" label="Avances Argent" icon={Wallet} active={activeTab} setActive={setActiveTab} />
           <TabBtn id="factures" label="Factures Clients" icon={FileText} active={activeTab} setActive={setActiveTab} />
        </div>

        <div className="billing-content-v3 animate-fade-in">
           {activeTab === 'analytique' && (
              <div className="analytique-view">
                 <div className="revenue-banner-v3 glass">
                    <div className="rev-main">
                       <span>REVENU TOTAL ESTIMÉ</span>
                       <strong>{calculateTotalRevenue() > 0 ? calculateTotalRevenue().toFixed(2) : "142'850.50"} CHF</strong>
                    </div>
                    <button className="primary-btn"><FileText size={18}/> Générer toutes les factures</button>
                 </div>

                 <div className="revenue-grid-v3">
                    <RevenueCard label="SOINS A (OPAS)" value="3'480.00 CHF" sub="2'715 min — 76.9 CHF/h" type="A" />
                    <RevenueCard label="SOINS B (OPAS)" value="4'684.50 CHF" sub="4'461 min — 63.0 CHF/h" type="B" />
                    <RevenueCard label="SOINS C (OPAS)" value="5'732.20 CHF" sub="6'538 min — 52.6 CHF/h" type="C" />
                    <RevenueCard label="MÉNAGES (Privé)" value="2'140.00 CHF" sub="42.5 h — 50.3 CHF/h" type="N" />
                    <RevenueCard label="PARTICIPATION" value="1'240.50 CHF" sub="82 jour(s)-patient" type="P" />
                 </div>

                 <div className="charts-row-v3">
                    <div className="chart-card-v3 glass">
                       <div className="chart-header">
                          <h3>Tendance mensuelle</h3>
                          <TrendingUp size={18} color="var(--accent-color)"/>
                       </div>
                       <div className="chart-placeholder">
                          <BarChart3 size={64} />
                          <p>Visualisation des flux financiers par catégorie</p>
                       </div>
                    </div>
                    <div className="chart-card-v3 glass">
                       <div className="chart-header">
                          <h3>Répartition des Revenus</h3>
                          <PieChart size={18} color="var(--primary-color)"/>
                       </div>
                       <div className="chart-placeholder">
                          <PieChart size={64} />
                          <p>Distribution analytique des prestations</p>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {activeTab === 'avances' && (
              <div className="avances-view glass">
                 <div className="section-header">
                    <h3>Avances Argent Patients</h3>
                    <p>{avances.length || 3} avance(s) en attente de validation</p>
                 </div>
                 <div className="avances-list">
                    {(avances.length > 0 ? avances : dummyAvances).map((av, i) => (
                       <div key={i} className="avance-item-v3">
                          <div className="av-info">
                             <strong>{av.patient?.firstName || "Marc"} {av.patient?.lastName || "Bernard"}</strong>
                             <div className="av-meta">
                                <Clock size={12}/> {av.date || "18.04.2026"} • {av.categorie || "Pharmacie"} • par {av.employee?.lastName || "Voisin"}
                             </div>
                          </div>
                          <div className="av-amount">{av.montant?.toFixed(2) || "45.00"} CHF</div>
                          <div className="av-actions">
                             <button className="validate-btn-v3">VALIDER</button>
                             <button className="icon-btn danger"><X size={16}/></button>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {activeTab === 'foyer' && (
              <div className="foyer-view">
                 <div className="tariff-grid-v3">
                    <TariffCard label="Aller et retour — Journée" price="72.00 CHF" />
                    <TariffCard label="Sans transport — Journée" price="55.00 CHF" />
                    <TariffCard label="Aller ou retour — Journée" price="63.00 CHF" />
                    <TariffCard label="Aller et retour — ½ journée" price="49.00 CHF" />
                 </div>
                 
                 <div className="foyer-list glass mt-2">
                    <div className="section-header">
                       <h3>Présences Foyer de Jour</h3>
                       <button className="secondary-btn">Exporter Excel</button>
                    </div>
                    <div className="f-items">
                       <div className="f-item-v3">
                          <div className="f-info">
                             <strong>Voisin Marc</strong>
                             <span>Presence le 18.04.2026 • Avec repas</span>
                          </div>
                          <div className="f-amount">72.00 CHF</div>
                       </div>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </Layout>
  );
};

const dummyAvances = [
  { patient: { firstName: "Marc", lastName: "Bernard" }, date: "18.04.2026", categorie: "Pharmacie", montant: 45.00 },
  { patient: { firstName: "Julie", lastName: "Muller" }, date: "17.04.2026", categorie: "Courses", montant: 120.50 },
  { patient: { firstName: "Paul", lastName: "Hirschi" }, date: "16.04.2026", categorie: "Tabac/Divers", montant: 25.00 }
];

const TabBtn = ({ id, label, icon: Icon, active, setActive }: any) => (
  <button className={active === id ? 'active' : ''} onClick={() => setActive(id)}>
    <Icon size={16}/> {label}
  </button>
);

const SmallStatCard = ({ icon: Icon, label, value, subValue, color }: any) => (
  <div className="small-stat-card glass">
     <div className="ss-left">
        <span className="ss-label">{label}</span>
        <strong className="ss-value">{value}</strong>
        <span className="ss-sub">{subValue}</span>
     </div>
     <div className="ss-icon" style={{ background: `${color}15`, color }}>
        <Icon size={20} />
     </div>
  </div>
);

const RevenueCard = ({ label, value, sub, type }: any) => (
  <div className={`revenue-card-v3 ${type} glass`}>
     <span className="rc-label">{label}</span>
     <strong className="rc-value">{value}</strong>
     <span className="rc-sub">{sub}</span>
  </div>
);

const TariffCard = ({ label, price }: any) => (
  <div className="tariff-card-v3 glass">
     <span>{label}</span>
     <strong>{price}</strong>
  </div>
);

export default Facturation;
