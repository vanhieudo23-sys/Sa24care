import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Sparkles, Package, Users, MessageSquare, Home, Boxes, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AmeliorationContinue from './AmeliorationContinue';
import MaterielManager from './MaterielManager';
import Partners from './Partners';
import Messages from './Messages';
import PlanMenage from './PlanMenage';
import GestionStock from './GestionStock';
import ProtocolesSoins from '../components/ProtocolesSoins';

const HubDivers = () => {
  const [activeTab, setActiveTab] = useState('amelioration');

  const tabs = [
    { id: 'amelioration', label: 'Amélioration', icon: Sparkles },
    { id: 'materiel', label: 'Matériel', icon: Package },
    { id: 'partenaires', label: 'Partenaire', icon: Users },
    { id: 'messages', label: 'Message', icon: MessageSquare },
    { id: 'menage', label: 'Plan Ménage', icon: Home },
    { id: 'stock', label: 'Gestion Stock', icon: Boxes },
    { id: 'protocoles', label: 'Protocoles', icon: BookOpen },
  ];

  return (
    <Layout title="" showBack>
      <div className="hub-divers-view cf-hub-root">
        <header className="section-header-v7">
          <div className="cf-pills-nav">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`cf-pill-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </header>

        <div className="hub-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'amelioration' && <AmeliorationContinue noLayout />}
              {activeTab === 'materiel' && <MaterielManager noLayout />}
              {activeTab === 'partenaires' && <Partners noLayout />}
              {activeTab === 'messages' && <Messages noLayout />}
              {activeTab === 'menage' && <PlanMenage noLayout />}
              {activeTab === 'stock' && <GestionStock noLayout />}
              {activeTab === 'protocoles' && <ProtocolesSoins />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

export default HubDivers;
