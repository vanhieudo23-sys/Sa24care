import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import PatientImport from './pages/PatientImport';
import PatientExport from './pages/PatientExport';
import Planning from './pages/Planning';
import RH from './pages/RH';
import Facturation from './pages/Facturation';
import Comptabilite from './pages/Comptabilite';
import FoyerDeJour from './pages/FoyerDeJour';
import StaffDashboard from './pages/StaffDashboard';
import Stocks from './pages/Stocks';
import OPAS from './pages/OPAS';
import Statistics from './pages/Statistics';
import Portal from './pages/Portal';
import Partners from './pages/Partners';
import MonthlyPlanning from './pages/MonthlyPlanning';
import Absences from './pages/Absences';
import PartnerPortal from './pages/PartnerPortal';
import DocumentTest from './pages/DocumentTest';
import Login from './pages/Login';
import LoginSoignant from './pages/LoginSoignant';
import DashboardSoignant from './pages/DashboardSoignant';
import { AuthProvider } from './context/AuthContext';
import { StaffPlanningProvider } from './context/StaffPlanningContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <NotificationProvider>
            <StaffPlanningProvider>
              <Router>
                <div className="app-container">
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/login-soignant" element={<LoginSoignant />} />
                    <Route path="/soignant" element={<DashboardSoignant />} />
                    <Route path="/" element={<Portal />} />
                    <Route path="/patients" element={<Patients />} />
                    <Route path="/patients/import" element={<PatientImport />} />
                    <Route path="/patients/export" element={<PatientExport />} />
                    <Route path="/patients/:id" element={<PatientDetails />} />
                    <Route path="/planification" element={<Planning />} />
                    <Route path="/planning-quotidien" element={<Planning />} />
                    <Route path="/rh" element={<RH />} />
                    <Route path="/facturation" element={<Facturation />} />
                    <Route path="/comptabilite" element={<Comptabilite />} />
                    <Route path="/foyer-de-jour" element={<FoyerDeJour />} />
                    <Route path="/mon-planning" element={<StaffDashboard />} />
                    <Route path="/stocks" element={<Stocks />} />
                    <Route path="/opas" element={<OPAS />} />
                    <Route path="/statistiques" element={<Statistics />} />
                    <Route path="/partenaires" element={<Partners />} />
                    <Route path="/planning-mensuel" element={<MonthlyPlanning />} />
                    <Route path="/absences" element={<Absences />} />
                    <Route path="/portail-partenaire" element={<PartnerPortal />} />
                    <Route path="/test-documents" element={<DocumentTest />} />
                  </Routes>
                </div>
              </Router>
            </StaffPlanningProvider>
          </NotificationProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
