import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Building2, Landmark, Phone, Mail, Globe, Search, Plus, 
  ChevronRight, ArrowUpRight, Shield, HeartPulse, Truck
} from 'lucide-react';
import './Partners.css';

const Partners = () => {
  const [activeCat, setActiveCat] = useState('all');

  const partners = [
    { id: 1, name: 'BCV Lausanne', cat: 'Banque', contact: 'Gestionnaire Pro', phone: '021 345 67 89', email: 'pro@bcv.ch' },
    { id: 2, name: 'SunStore Pharmacie', cat: 'Pharmacie', contact: 'Service Commande', phone: '021 999 00 11', email: 'commandes@sunstore.ch' },
    { id: 3, name: 'Caisse de Compensation (AVS)', cat: 'Institution', contact: 'Service Cotisations', phone: '021 888 77 66', email: 'avs@vd.ch' },
    { id: 4, name: 'Hôpital de Lausanne (CHUV)', cat: 'Hôpital', contact: 'Admission', phone: '021 314 11 11', email: 'admission@chuv.ch' },
    { id: 5, name: 'Service du Chômage (ORP)', cat: 'Institution', contact: 'Service Employeurs', phone: '021 777 55 44', email: 'orp@vd.ch' },
  ];

  return (
    <Layout title="Gestion des Partenaires">
      <div className="partners-page">
        <div className="partners-header">
           <div className="search-partners">
             <Search size={20} />
             <input type="text" placeholder="Rechercher un partenaire, une banque, une pharmacie..." />
           </div>
           <button className="primary-btn"><Plus size={18} /> Ajouter Partenaire</button>
        </div>

        <div className="partners-grid">
          <div className="p-filters-sidebar">
             <button className={activeCat === 'all' ? 'active' : ''} onClick={() => setActiveCat('all')}>Tous les partenaires</button>
             <button className={activeCat === 'banque' ? 'active' : ''} onClick={() => setActiveCat('banque')}><Landmark size={16} /> Banques</button>
             <button className={activeCat === 'pharmacie' ? 'active' : ''} onClick={() => setActiveCat('pharmacie')}><HeartPulse size={16} /> Pharmacies</button>
             <button className={activeCat === 'fournisseur' ? 'active' : ''} onClick={() => setActiveCat('fournisseur')}><Truck size={16} /> Fournisseurs</button>
             <button className={activeCat === 'institution' ? 'active' : ''} onClick={() => setActiveCat('institution')}><Shield size={16} /> Institutions (Canton, AVS)</button>
          </div>

          <div className="p-list-view">
             {partners.map(p => (
               <div key={p.id} className="partner-card">
                  <div className="p-card-header">
                    <div className="p-icon-circle">
                       {p.cat === 'Banque' && <Landmark size={24} />}
                       {p.cat === 'Pharmacie' && <HeartPulse size={24} />}
                       {p.cat === 'Institution' && <Shield size={24} />}
                       {p.cat === 'Hôpital' && <Building2 size={24} />}
                    </div>
                    <div className="p-name-info">
                       <strong>{p.name}</strong>
                       <span>{p.cat}</span>
                    </div>
                    <button className="p-link-btn"><ArrowUpRight size={18} /></button>
                  </div>
                  <div className="p-card-body">
                    <div className="p-contact-item"><User size={14} /> {p.contact}</div>
                    <div className="p-contact-item"><Phone size={14} /> {p.phone}</div>
                    <div className="p-contact-item"><Mail size={14} /> {p.email}</div>
                  </div>
                  <div className="p-card-actions">
                     <button className="p-action-btn">Facturation directe</button>
                     <button className="p-action-btn primary">Suivi Mandat</button>
                  </div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

const User = ({ size }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

export default Partners;
