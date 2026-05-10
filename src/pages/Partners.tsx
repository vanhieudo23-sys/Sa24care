import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Search, Plus, Download, Mail, Phone, MapPin, 
  Stethoscope, Building2, Shield, MoreVertical, 
  Edit2, Trash2, Filter, ChevronRight, Sparkles,
  Key, UserCheck, Clock, Monitor, Send,
  ShieldCheck, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Partners.css';

interface PartnersProps {
  noLayout?: boolean;
}

const Partners: React.FC<PartnersProps> = ({ noLayout = false }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('annuaire');
  const [searchQuery, setSearchQuery] = useState('');

  const partnersData = [
    { name: 'Dr Christian Aebersold', type: 'Cabinet médical', address: 'Bärletweg 8, 2555 Brügg', phone: '+41 (0)32 373 16 46', email: 'praxis.aebersold@hin.ch', status: 'Actif', lastLogin: '10 min ago' },
  ];

  const content = (
    <div className="cf-partners-dashboard cf-page-habit">
        {!noLayout && (
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Réseau Partenaires</h1>
            <p className="plan-subtitle">Annuaire médical & accès portails.</p>
          </div>
          
          <div className="cf-pills-nav">
            <button className={`cf-pill-btn ${activeTab === 'annuaire' ? 'active' : ''}`} onClick={() => setActiveTab('annuaire')}>
              <Building2 size={18} /> Annuaire Réseau
            </button>
            <button className={`cf-pill-btn ${activeTab === 'acces' ? 'active' : ''}`} onClick={() => setActiveTab('acces')}>
              <ShieldCheck size={18} /> Accès Portails
            </button>
          </div>
        </header>
        )}

        <div className="p-panel-content">
           <div className="p-annuaire-grid">
              {partnersData.map((p, i) => (
                <div key={i} className="p-card-v5 cf-glass-card">
                   <h3>{p.name}</h3>
                   <p>{p.address}</p>
                </div>
              ))}
           </div>
        </div>
    </div>
  );

  if (noLayout) return content;

  return (
    <Layout title="" showBack>
      {content}
    </Layout>
  );
};

export default Partners;
