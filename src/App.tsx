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
          <StaffPlanningProvider>
            <Router>
              <ErrorBoundary>
                {/* Diagnostic visible même en cas de crash partiel */}
                <div style={{ position: 'fixed', top: 10, right: 10, padding: '8px 12px', background: '#ef4444', color: 'white', fontSize: '12px', zIndex: 99999, borderRadius: '4px', fontWeight: 'bold', boxShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
                  SYSTÈME SA24CARE V2.1 ACTIVE
                </div>
                
                <Routes>
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/login-soignant" element={<LoginSoignant />} />
                  <Route path="/login-collaborator" element={<LoginCollaborator />} />
                  <Route path="/login-partner" element={<LoginPartner />} />

                  {/* ── Soignant (Caregiver) Hub ── */}
                  <Route path="/soignant" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><HubSoignant /></ProtectedRoute>} />

                  {/* Core Dashboard — ADMIN only */}
                  <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><Dashboard /></ProtectedRoute>} />

                  {/* Patients Module */}
                  <Route path="/patients" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE']}><Patients /></ProtectedRoute>} />
                  <Route path="/patients/:id" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE']}><PatientDetails /></ProtectedRoute>} />
                  <Route path="/contrats-patients" element={<ProtectedRoute allowedRoles={['ADMIN']}><ContratsPatients /></ProtectedRoute>} />
                  <Route path="/portail-patient" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE']}><PortailPatient /></ProtectedRoute>} />

                  {/* Planification */}
                  <Route path="/planification" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE', 'EMPLOYEE']}><HubPlanification /></ProtectedRoute>} />
                  <Route path="/planning-quotidien" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE', 'EMPLOYEE']}><PlanningQuotidien /></ProtectedRoute>} />
                  <Route path="/planning-prestations" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'NURSE', 'EMPLOYEE']}><PlanningPrestations /></ProtectedRoute>} />

                  {/* RH */}
                  <Route path="/rh" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><HubRH /></ProtectedRoute>} />
                  <Route path="/salaires" element={<ProtectedRoute allowedRoles={['ADMIN']}><Salaires /></ProtectedRoute>} />
                  <Route path="/absences" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><Absences /></ProtectedRoute>} />
                  <Route path="/gestion-employes" element={<ProtectedRoute allowedRoles={['ADMIN']}><GestionEmployes /></ProtectedRoute>} />
                  <Route path="/timesheets" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><EmployeeTimesheet /></ProtectedRoute>} />

                  {/* Finance */}
                  <Route path="/finance" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubFinancier /></ProtectedRoute>} />
                  <Route path="/hub-financier" element={<ProtectedRoute allowedRoles={['ADMIN']}><HubFinancier /></ProtectedRoute>} />
                  <Route path="/facturation" element={<ProtectedRoute allowedRoles={['ADMIN']}><Facturation /></ProtectedRoute>} />

                  {/* Clinical & Specialized */}
                  <Route path="/opas" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF', 'NURSE']}><OPAS /></ProtectedRoute>} />
                  <Route path="/foyer-de-jour" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF', 'NURSE']}><FoyerDeJour /></ProtectedRoute>} />
                  <Route path="/hub-soignants" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF', 'NURSE']}><HubSoignants /></ProtectedRoute>} />
                  <Route path="/hub-divers" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><HubDivers /></ProtectedRoute>} />
                  <Route path="/messages" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF', 'NURSE', 'EMPLOYEE']}><Messages /></ProtectedRoute>} />
                  <Route path="/stocks" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><Stocks /></ProtectedRoute>} />
                  <Route path="/plan-menage" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']}><PlanMenage /></ProtectedRoute>} />

                  {/* Soignant Dashboard */}
                  <Route path="/dashboard-soignant" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><DashboardSoignant /></ProtectedRoute>} />
                  <Route path="/mon-planning" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><StaffDashboard /></ProtectedRoute>} />
                  <Route path="/enregistrer-actions" element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'EMPLOYEE', 'NURSE']}><EnregistrerActions /></ProtectedRoute>} />
                </Routes>
              </ErrorBoundary>
            </Router>
          </StaffPlanningProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
