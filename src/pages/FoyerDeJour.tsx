import { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Users, Wallet, Plus, 
  Calendar, CheckCircle, Clock, Utensils, Gift 
} from 'lucide-react';
import './FoyerDeJour.css';

const FoyerDeJour = () => {
  const [activeTab, setActiveTab] = useState('frequences');

  return (
    <Layout title="Gestion Foyer de Jour / CAT">
      <div className="cat-page">
        <div className="cat-tabs">
          <TabBtn id="frequences" label="Fréquences CAT" icon={Users} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="repas" label="Repas Livrés" icon={Utensils} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="dons" label="Dons & Frais" icon={Gift} active={activeTab} setActive={setActiveTab} />
          <TabBtn id="argent" label="Argent de Poche" icon={Wallet} active={activeTab} setActive={setActiveTab} />
        </div>

        <div className="cat-content">
          {activeTab === 'frequences' && (
            <div className="cat-section animate-fade-in">
              <div className="action-bar-cat">
                <div className="date-display">
                  <Calendar size={20} />
                  <span>Aujourd'hui, {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                </div>
                <button className="primary-btn"><Plus size={18} /> Enregistrer Présences</button>
              </div>

              <div className="presence-grid">
                <PresenceCard name="Jeanine Benoit" status="Present" type="Journée" />
                <PresenceCard name="Marguerite Houmard" status="Absent" type="N/A" />
                <PresenceCard name="Paul Girard" status="Present" type="Matin" />
              </div>
            </div>
          )}

          {activeTab === 'repas' && (
            <div className="cat-section animate-fade-in">
              <div className="repas-stats">
                <div className="stat-mini"><span>Repas prévus:</span> <strong>12</strong></div>
                <div className="stat-mini"><span>Livrés:</span> <strong>8</strong></div>
              </div>
              <div className="table-container-cat">
                <table className="cat-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Régime</th>
                      <th>Lieu de livraison</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Jeanine Benoit</td>
                      <td>Standard</td>
                      <td>Foyer de Jour</td>
                      <td><span className="cat-badge-ok">Livré</span></td>
                    </tr>
                    <tr>
                      <td>Marguerite Houmard</td>
                      <td>Sans sel</td>
                      <td>Domicile</td>
                      <td><span className="cat-badge-wait">En cours</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'dons' && (
            <div className="cat-section animate-fade-in">
              <div className="dons-form-card">
                <h3>Enregistrer un don ou un frais</h3>
                <div className="dons-form">
                  <div className="f-group">
                    <label>Donateur / Patient</label>
                    <input type="text" placeholder="Rechercher..." />
                  </div>
                  <div className="f-group">
                    <label>Montant (CHF)</label>
                    <input type="number" placeholder="0.00" />
                  </div>
                  <div className="f-group">
                    <label>Type</label>
                    <select>
                      <option>Don libre</option>
                      <option>Frais d'animation</option>
                      <option>Sortie culturelle</option>
                    </select>
                  </div>
                  <button className="primary-btn full">Valider l'entrée</button>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'argent' && (
            <div className="cat-section animate-fade-in">
              <div className="wallet-overview">
                <div className="wallet-card">
                  <div className="wallet-icon"><Wallet size={24} /></div>
                  <div className="wallet-info">
                    <span>Fonds de roulement CAT</span>
                    <strong>1'250.00 CHF</strong>
                  </div>
                </div>
              </div>
              <div className="table-container-cat">
                <table className="cat-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Patient</th>
                      <th>Libellé</th>
                      <th>Sortie (CHF)</th>
                      <th>Entrée (CHF)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>18.04.2026</td>
                      <td>Jeanine Benoit</td>
                      <td>Argent de poche hebdo</td>
                      <td className="out">-50.00</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td>15.04.2026</td>
                      <td>Famille Girard</td>
                      <td>Approvisionnement</td>
                      <td></td>
                      <td className="in">+200.00</td>
                    </tr>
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

const TabBtn = ({ id, label, icon: Icon, active, setActive }: any) => (
  <button 
    className={`cat-tab-btn ${active === id ? 'active' : ''}`}
    onClick={() => setActive(id)}
  >
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

const PresenceCard = ({ name, status, type }: any) => (
  <div className={`presence-card ${status.toLowerCase()}`}>
    <div className="p-avatar">{name.charAt(0)}</div>
    <div className="p-info">
      <h4>{name}</h4>
      <span>{type}</span>
    </div>
    <div className="p-status">
      {status === 'Present' ? <CheckCircle size={20} color="#10b981" /> : <Clock size={20} color="#94a3b8" />}
    </div>
  </div>
);

export default FoyerDeJour;
