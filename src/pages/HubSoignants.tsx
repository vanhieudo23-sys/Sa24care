import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar, Clock, MapPin, MessageSquare, Package,
  Car, Receipt, DollarSign, BookOpen, LayoutDashboard,
  Bell, Sun, Moon, Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSoignant from './DashboardSoignant';
import MonthlyPlanning from './MonthlyPlanning';
import PlanMenage from './PlanMenage';
import Messages from './Messages';
import PlanificationHebdomadaire from '../components/PlanificationHebdomadaire';
import PlanificationVueEnsemble from '../components/PlanificationVueEnsemble';
import CommandeMateriel from '../components/CommandeMateriel';
import EnregistrementKM from '../components/EnregistrementKM';
import TicketsParking from '../components/TicketsParking';
import AvancesPatient from '../components/AvancesPatient';
import ProtocolesSoins from '../components/ProtocolesSoins';
import NotificationSystem from '../components/notifications/NotificationSystem';
import DarkModeToggle from '../components/DarkModeToggle';
import { useAuthContext } from '../context/AuthContext';
import { StaffPlanningProvider, useStaffPlanning } from '../context/StaffPlanningContext';
import { format } from 'date-fns';
import './HubSoignants.css';

const HubContent: React.FC = () => {
  const { user } = useAuthContext();
  const [searchParams] = useSearchParams();
  const staffPlanning = useStaffPlanning();

  const currentCaregiverName = staffPlanning.matchedCaregiverName || user?.name || 'Soignant';

  const tabs = [
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'planning-mensuel', label: 'Planning mensuel', icon: Calendar },
    { id: 'planning-vue', label: 'Vue d\'ensemble', icon: LayoutDashboard },
    { id: 'tournees', label: 'Tournées', icon: MapPin },
    { id: 'menages', label: 'Plan de ménage', icon: Home },
    { id: 'messagerie', label: 'Messagerie', icon: MessageSquare },
    { id: 'commandes', label: 'Commande', icon: Package },
    { id: 'km', label: 'KM', icon: Car },
    { id: 'parking', label: 'Parking', icon: Receipt },
    { id: 'avances', label: 'Avances', icon: DollarSign },
    { id: 'protocoles', label: 'Protocoles', icon: BookOpen },
  ];

  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'planning');

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      const modals = document.querySelectorAll('.ds-modal-overlay, .cf-modal-overlay');
      if (modals.length) return;
    }
    const tabMap: Record<string, string> = {
      '1': 'planning', '2': 'planning-mensuel', '3': 'planning-vue', '4': 'tournees',
      '5': 'menages', '6': 'messagerie', '7': 'commandes', '8': 'km',
      '9': 'parking', '0': 'avances',
    };
    if (e.altKey && tabMap[e.key]) {
      setActiveTab(tabMap[e.key]);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <Layout title="" showBack>
      <div className="hub-soignants-view cf-page-habit">
        <header className="section-header-v7">
          <div className="title-group">
            <h1 className="plan-main-title">Hub Soignants</h1>
            <p className="plan-subtitle">Planning, suivi, enregistrements et protocoles.</p>
          </div>
          <div className="hub-header-right">
            <NotificationSystem />
            <DarkModeToggle />
          </div>
        </header>

        <div className="cf-pills-nav hub-pills-scroll">
          {tabs.map((tab, idx) => (
            <button
              key={tab.id}
              className={`cf-pill-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={`Alt+${idx === 9 ? '0' : idx + 1} — ${tab.label}`}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="hub-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'planning' && (
                <PlanificationHebdomadaire
                  caregiverId={staffPlanning.selectedCaregiverId}
                  caregiverName={currentCaregiverName}
                />
              )}

              {activeTab === 'planning-mensuel' && (
                <MonthlyPlanning noLayout employeeId={staffPlanning.selectedCaregiverId} isStaffView />
              )}

              {activeTab === 'planning-vue' && (
                <PlanificationVueEnsemble date={staffPlanning.selectedDate} />
              )}

              {activeTab === 'tournees' && <DashboardSoignant noLayout />}

              {activeTab === 'menages' && <PlanMenage />}

              {activeTab === 'messagerie' && <Messages noLayout />}

              {activeTab === 'commandes' && <CommandeMateriel />}

              {activeTab === 'km' && <EnregistrementKM />}

              {activeTab === 'parking' && <TicketsParking />}

              {activeTab === 'avances' && <AvancesPatient />}

              {activeTab === 'protocoles' && <ProtocolesSoins />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

const HubSoignants: React.FC = () => (
  <StaffPlanningProvider>
    <HubContent />
  </StaffPlanningProvider>
);

export default HubSoignants;
