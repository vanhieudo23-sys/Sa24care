import React from 'react';
import Layout from '../components/Layout';
import MonthlyPlanning from './MonthlyPlanning';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useAuthContext } from '../context/AuthContext';
import { useStaffPlanning } from '../context/StaffPlanningContext';
import { RefreshCcw } from 'lucide-react';
import './StaffDashboard.css';

const StaffDashboard = () => {
  const { user } = useAuthContext();
  const planning = useStaffPlanning();

  const displayName = planning.matchedCaregiverName || user?.name || 'Soignant';
  const displayInitials = displayName.split(' ').map((n: string) => n.charAt(0)).join('').substring(0, 2).toUpperCase();

  const mainContent = (
    <div className="staff-portal">
      <header className="ds-header-v7">
        <div className="ds-welcome-v7">
          <h2 className="ds-main-title">Planning Mensuel</h2>
          <p className="ds-subtitle">{format(new Date(), 'EEEE dd MMMM', { locale: fr })}</p>
        </div>
        <div className="ds-header-actions-v7">
          <button className="ds-nav-btn-v7" onClick={() => window.location.reload()}><RefreshCcw size={18} /></button>
          <div className="ds-avatar">{displayInitials}</div>
        </div>
      </header>

      <div className="ds-app-content">
        {/* Performance Summary */}
        <section className="ds-kpi-scroller">
          <div className="ds-kpi-pill blue">
            <span>Progrès: {planning?.grandTotals?.validated ?? 0}/{planning?.grandTotals?.count ?? 0}</span>
          </div>
          <div className="ds-kpi-pill purple">
            <span>Heures: {planning?.grandTotals?.actualHours?.toFixed(1) ?? '0.0'}h</span>
          </div>
        </section>

        {/* The Core Content: Monthly Planning */}
        <section className="ds-planning-section animate-fade-in">
          <MonthlyPlanning noLayout={true} />
        </section>
      </div>
    </div>
  );

  return <Layout title="Planning Mensuel">{mainContent}</Layout>;
};

export default StaffDashboard;
