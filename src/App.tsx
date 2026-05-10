import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';
import { StaffPlanningProvider } from './context/StaffPlanningContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

import Login from './pages/Login';
import LoginSoignant from './pages/LoginSoignant';
import LoginCollaborator from './pages/LoginCollaborator';
import LoginPartner from './pages/LoginPartner';
import Dashboard from './pages/Dashboard';
import DashboardSoignant from './pages/DashboardSoignant';
import HubSoignant from './pages/HubSoignant';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import PlanningPrestations from './pages/PlanningPrestations';
import Facturation from './pages/Facturation';
import Salaires from './pages/Salaires';
import Absences from './pages/Absences';
import HubPlanification from './pages/HubPlanification';
import HubRH from './pages/HubRH';
import HubFinancier from './pages/HubFinancier';
import ContratsPatients from './pages/ContratsPatients';
import PortailPatient from './pages/PortailPatient';
import StaffDashboard from './pages/StaffDashboard';
import PlanningQuotidien from './pages/PlanningQuotidien';
import EmployeeTimesheet from './pages/EmployeeTimesheet';
import GestionEmployes from './pages/GestionEmployes';
import GestionFormationsRH from './pages/GestionFormationsRH';
import ValidationDemandesAbsence from './pages/ValidationDemandesAbsence';
import GestionTarifs from './pages/GestionTarifs';
import GestionDettes from './pages/GestionDettes';
import GestionAssurances from './pages/GestionAssurances';
import OPAS from './pages/OPAS';
import AmeliorationContinue from './pages/AmeliorationContinue';
import Messages from './pages/Messages';
import Stocks from './pages/Stocks';
import Partners from './pages/Partners';
import PartnerPortal from './pages/PartnerPortal';
import FoyerDeJour from './pages/FoyerDeJour';
import HubSoignants from './pages/HubSoignants';
import HubDivers from './pages/HubDivers';
import PlanMenage from './pages/PlanMenage';

import EnregistrerActions from './pages/EnregistrerActions';

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
    <NotificationProvider>
    <Router>
      <ErrorBoundary>
      {/* Diagnostic simple */}
      <div style={{ position: 'fixed', top: 0, right: 0, padding: '5px', background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: '10px', zIndex: 9999 }}>
        CareFlow System Active
      </div>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login-soignant" element={<LoginSoignant />} />
        <Route path="/login-collaborator" element={<LoginCollaborator />} />
        <Route path="/login-partner" element={<LoginPartner />} />

        {/* ── Soignant (Caregiver) Hub — dedicated space ── */}
        <Route path="/soignant" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><HubSoignant /></ProtectedRoute>} />

        {/* Core Dashboard — ADMIN only */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><Dashboard /></ProtectedRoute>} />

        {/* Patients Module — STAFF + ADMIN */}
        <Route path="/patients" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><Patients /></ProtectedRoute>} />
        <Route path="/patients/:id" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><PatientDetails /></ProtectedRoute>} />
        <Route path="/contrats-patients" element={<ProtectedRoute allowedRoles={['ADMIN']}><ContratsPatients /></ProtectedRoute>} />
        <Route path="/portail-patient" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><PortailPatient /></ProtectedRoute>} />

        {/* Planification Module — STAFF + ADMIN */}
        <Route path="/planification" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><HubPlanification /></ProtectedRoute>} />
        <Route path="/planning-mensuel" element={<Navigate to="/planification" replace />} />
        <Route path="/planification-admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><PlanningPrestations /></ProtectedRoute>} />
        <Route path="/planning-quotidien" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><PlanningQuotidien /></ProtectedRoute>} />

        {/* RH Module — ADMIN only */}
        <Route path="/rh" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubRH /></ProtectedRoute>} />
        <Route path="/salaires" element={<ProtectedRoute allowedRoles={['ADMIN']}><Salaires /></ProtectedRoute>} />
        <Route path="/absences" element={<ProtectedRoute allowedRoles={['ADMIN']}><Absences /></ProtectedRoute>} />
        <Route path="/gestion-employes" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionEmployes /></ProtectedRoute>} />
        <Route path="/gestion-formations" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionFormationsRH /></ProtectedRoute>} />
        <Route path="/timesheets" element={<ProtectedRoute allowedRoles={['ADMIN']}><EmployeeTimesheet /></ProtectedRoute>} />
        <Route path="/validation-absences" element={<ProtectedRoute allowedRoles={['ADMIN']}><ValidationDemandesAbsence /></ProtectedRoute>} />

        {/* Finance Module — ADMIN only */}
        <Route path="/finance" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubFinancier /></ProtectedRoute>} />
        <Route path="/hub-financier" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubFinancier /></ProtectedRoute>} />
        <Route path="/facturation" element={<ProtectedRoute allowedRoles={['ADMIN']}><Facturation /></ProtectedRoute>} />
        <Route path="/gestion-tarifs" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionTarifs /></ProtectedRoute>} />
        <Route path="/gestion-dettes" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionDettes /></ProtectedRoute>} />
        <Route path="/gestion-assurances" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionAssurances /></ProtectedRoute>} />

        {/* OPAS Module — ADMIN only */}
        <Route path="/opas" element={<ProtectedRoute allowedRoles={['ADMIN']}><OPAS /></ProtectedRoute>} />
        <Route path="/opas/catalogue" element={<ProtectedRoute allowedRoles={['ADMIN']}><OPAS /></ProtectedRoute>} />
        <Route path="/opas/planification" element={<ProtectedRoute allowedRoles={['ADMIN']}><OPAS /></ProtectedRoute>} />
        <Route path="/opas/pilote" element={<ProtectedRoute allowedRoles={['ADMIN']}><OPAS /></ProtectedRoute>} />

        {/* Hub Soignants — STAFF + ADMIN */}
        <Route path="/soignants" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><HubSoignants /></ProtectedRoute>} />
        <Route path="/hub-soignants" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><HubSoignants /></ProtectedRoute>} />
        <Route path="/dashboard-soignant" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><StaffPlanningProvider><DashboardSoignant /></StaffPlanningProvider></ProtectedRoute>} />
        <Route path="/EmployeeDashboard" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><StaffPlanningProvider><DashboardSoignant /></StaffPlanningProvider></ProtectedRoute>} />
        <Route path="/mon-planning" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><StaffPlanningProvider><StaffDashboard /></StaffPlanningProvider></ProtectedRoute>} />
        <Route path="/feuille-temps" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><StaffPlanningProvider><EmployeeTimesheet /></StaffPlanningProvider></ProtectedRoute>} />
        <Route path="/enregistrer" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><EnregistrerActions /></ProtectedRoute>} />

        {/* Hub Divers — ADMIN only */}
        <Route path="/divers" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubDivers /></ProtectedRoute>} />
        <Route path="/hub-divers" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubDivers /></ProtectedRoute>} />
        <Route path="/plan-menage" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><PlanMenage /></ProtectedRoute>} />

        {/* Foyer de Jour — ADMIN only */}
        <Route path="/foyer" element={<ProtectedRoute allowedRoles={['ADMIN']}><FoyerDeJour /></ProtectedRoute>} />
        <Route path="/foyer-de-jour" element={<ProtectedRoute allowedRoles={['ADMIN']}><FoyerDeJour /></ProtectedRoute>} />

        {/* Legacy / Direct paths */}
        <Route path="/amelioration-continue" element={<ProtectedRoute allowedRoles={['ADMIN']}><AmeliorationContinue /></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}><Messages /></ProtectedRoute>} />
        <Route path="/stocks" element={<ProtectedRoute allowedRoles={['ADMIN']}><Stocks /></ProtectedRoute>} />
        <Route path="/partenaires" element={<ProtectedRoute allowedRoles={['ADMIN']}><Partners /></ProtectedRoute>} />
        <Route path="/partner-portal" element={<ProtectedRoute allowedRoles={['PARTNER', 'ADMIN']}><PartnerPortal /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </ErrorBoundary>
    </Router>
    </NotificationProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
