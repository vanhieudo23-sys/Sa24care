import { useState } from 'react';
import Layout from '../components/Layout';
import { Calendar, Activity } from 'lucide-react';
import PlanificationOPAS from './PlanificationOPAS';
import PiloteOPAS from './PiloteOPAS';
import './OPAS.css';

const OPAS = () => {
  const [activeTab, setActiveTab] = useState('mandats');

  const renderContent = () => {
    switch (activeTab) {
      case 'pilote':
        return <PiloteOPAS noLayout />;
      case 'mandats':
      default:
        return <PlanificationOPAS noLayout />;
    }
  };

  return (
    <Layout title="" showBack>
      <div className="cf-opas-view cf-page-habit">
        <header className="section-header-v7">
          <div className="cf-pills-nav">
            <button 
              className={`cf-pill-btn ${activeTab === 'mandats' ? 'active' : ''}`}
              onClick={() => setActiveTab('mandats')}
            >
              <Calendar size={16} /> Planification OPAS
            </button>
            <button 
              className={`cf-pill-btn ${activeTab === 'pilote' ? 'active' : ''}`}
              onClick={() => setActiveTab('pilote')}
            >
              <Activity size={16} /> Pilote OPAS
            </button>
          </div>
        </header>

        <div className="opas-content-area">
          {renderContent()}
        </div>
      </div>
    </Layout>
  );
};

export default OPAS;
