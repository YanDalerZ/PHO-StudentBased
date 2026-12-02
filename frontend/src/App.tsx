import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Menu } from 'lucide-react';

import { MockDataProvider } from './context/MockDataContext';

import Login from './Login';
import RegistrationForm from './pages/RegistrationForm';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentRegistry from './pages/teacher/StudentRegistry';
import StudentProfile from './pages/teacher/StudentProfile';

import PatientInfoForm from './components/forms/PatientInfoForm';
import OralHealthForm from './components/forms/OralHealthForm';
import DewormingForm from './components/forms/DewormingForm';
import ImmunizationForm from './components/forms/ImmunizationForm';
import VitalSignsForm from './components/forms/VitalSignsForm';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { hasModulePermission } from './lib/access';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { Sidebar } from './components/common/Sidebar';

import SuperUserDashboard from './pages/superuser/SuperUserDashboard';
import PatientInfoDash from './pages/superuser/PatientInfoDash';
import OralHealthDash from './pages/superuser/OralHealthDash';
import DewormingDash from './pages/superuser/DewormingDash';
import ImmunizationDash from './pages/superuser/ImmunizationDash';
import VitalSignsDash from './pages/superuser/VitalSignsDash';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ContactSupport from './pages/public/ContactSupport';
import AccountSetup from './pages/public/AccountSetup';
import { CookiePolicy, PrivacyPolicy } from './pages/public/PolicyPages';
import SupportQueue from './pages/admin/SupportQueue';
import ProvisionRequestedUser from './pages/admin/ProvisionRequestedUser';
import ModuleManagement from './pages/admin/ModuleManagement';
import SchoolManagement from './pages/admin/SchoolManagement';
import SystemSettings from './pages/admin/SystemSettings';
import InvitationGovernance from './pages/admin/InvitationGovernance';
import AuditLogBrowser from './pages/admin/AuditLogBrowser';
import AccessDenied from './pages/AccessDenied';
import PublicRegistration from './pages/public/PublicRegistration';
import InvitationManagement from './pages/teacher/InvitationManagement';
import RegistrationReviewQueue from './pages/teacher/RegistrationReviewQueue';
import ConsolidatedReportPage from './pages/reports/ConsolidatedReportPage';
import ReportTargetPage from './pages/reports/ReportTargetPage';
import type { ModuleSlug } from './types';

const REPORT_MODULES = new Set<ModuleSlug>(['patient-info', 'oral-health', 'deworming', 'immunization', 'vital-signs']);

const ModuleReportRoute = () => {
  const { moduleSlug } = useParams();
  const { effectiveAccess } = useAuth();
  if (!moduleSlug || !REPORT_MODULES.has(moduleSlug as ModuleSlug)) {
    return <Navigate to="/forbidden" replace />;
  }
  const typedModule = moduleSlug as ModuleSlug;
  const canReport = hasModulePermission(effectiveAccess, typedModule, 'can_report');
  return (
    <ProtectedRoute requiredModule={typedModule} requiredAction={canReport ? 'can_report' : 'can_export'}>
      <ConsolidatedReportPage key={typedModule} moduleSlug={typedModule} />
    </ProtectedRoute>
  );
};

const ModuleTargetRoute = () => {
  const { moduleSlug } = useParams();
  if (!moduleSlug || !REPORT_MODULES.has(moduleSlug as ModuleSlug)) return <Navigate to="/forbidden" replace />;
  return <ProtectedRoute requiredModule={moduleSlug as ModuleSlug} requiredAction="can_manage_targets"><ReportTargetPage /></ProtectedRoute>;
};

// Dashboard Layout Wrapper to manage Sidebar and Page Content
const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="dashboard-content flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header with Hamburger Menu */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            PHO<span className="text-teal-600 dark:text-teal-500">Student</span>
          </h1>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Main Page Content */}
        <main className="dashboard-main flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-surface-dark">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MockDataProvider>
        <Toaster position="top-right" />
        <Router>
          <Routes>
            {/* Redirect root path to /Login */}
            <Route path="/" element={<Navigate to="/Login" replace />} />

            {/* Public Routes */}
            <Route path="/Login" element={<Login />} />
            <Route path="/register/:token" element={<PublicRegistration />} />
            <Route path="/contact" element={<ContactSupport />} />
            <Route path="/account-setup" element={<AccountSetup />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/forbidden" element={<ProtectedRoute><AccessDenied /></ProtectedRoute>} />

            {/* Student Registration Route (Teacher / SuperUser Staff Only) */}
            <Route
              path="/registration-form"
              element={
                <ProtectedRoute allowedRoles={['school_staff', 'superuser']} requiredModule="patient-info" requiredAction="can_create">
                  <RegistrationForm />
                </ProtectedRoute>
              }
            />

            {/* Teacher Portal Routes */}
            <Route
              path="/teacher"
              element={
                <ProtectedRoute allowedRoles={['school_staff']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <TeacherDashboard />
                </ProtectedRoute>
              } />
              <Route path="students" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <StudentRegistry />
                </ProtectedRoute>
              } />
              <Route path="registration-invitations" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_create">
                  <InvitationManagement />
                </ProtectedRoute>
              } />
              <Route path="registration-reviews" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_approve_registration">
                  <RegistrationReviewQueue />
                </ProtectedRoute>
              } />
              <Route path="students/:id" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <StudentProfile />
                </ProtectedRoute>
              } />
              <Route path="students/:id/patient-info" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <PatientInfoForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/oral-health" element={
                <ProtectedRoute requiredModule="oral-health" requiredAction="can_view">
                  <OralHealthForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/deworming" element={
                <ProtectedRoute requiredModule="deworming" requiredAction="can_view">
                  <DewormingForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/immunization" element={
                <ProtectedRoute requiredModule="immunization" requiredAction="can_view">
                  <ImmunizationForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/immuniz" element={
                <ProtectedRoute requiredModule="immunization" requiredAction="can_view">
                  <ImmunizationForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/vital-signs" element={
                <ProtectedRoute requiredModule="vital-signs" requiredAction="can_view">
                  <VitalSignsForm />
                </ProtectedRoute>
              } />
              <Route path="reports/:moduleSlug" element={<ModuleReportRoute />} />
              <Route path="report-targets/:moduleSlug" element={<ModuleTargetRoute />} />
            </Route>

            {/* Super User Portal Routes */}
            <Route
              path="/superuser"
              element={
                <ProtectedRoute allowedRoles={['superuser']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <SuperUserDashboard />
                </ProtectedRoute>
              } />
              <Route path="patient-info" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <PatientInfoDash />
                </ProtectedRoute>
              } />
              <Route path="students" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <StudentRegistry />
                </ProtectedRoute>
              } />
              <Route path="students/:id" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <StudentProfile />
                </ProtectedRoute>
              } />
              <Route path="students/:id/patient-info" element={
                <ProtectedRoute requiredModule="patient-info" requiredAction="can_view">
                  <PatientInfoForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/oral-health" element={
                <ProtectedRoute requiredModule="oral-health" requiredAction="can_view">
                  <OralHealthForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/deworming" element={
                <ProtectedRoute requiredModule="deworming" requiredAction="can_view">
                  <DewormingForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/immunization" element={
                <ProtectedRoute requiredModule="immunization" requiredAction="can_view">
                  <ImmunizationForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/immuniz" element={
                <ProtectedRoute requiredModule="immunization" requiredAction="can_view">
                  <ImmunizationForm />
                </ProtectedRoute>
              } />
              <Route path="students/:id/vital-signs" element={
                <ProtectedRoute requiredModule="vital-signs" requiredAction="can_view">
                  <VitalSignsForm />
                </ProtectedRoute>
              } />

              <Route path="oral-health" element={
                <ProtectedRoute requiredModule="oral-health" requiredAction="can_view">
                  <OralHealthDash />
                </ProtectedRoute>
              } />
              <Route path="deworming" element={
                <ProtectedRoute requiredModule="deworming" requiredAction="can_view">
                  <DewormingDash />
                </ProtectedRoute>
              } />
              <Route path="immunization" element={
                <ProtectedRoute requiredModule="immunization" requiredAction="can_view">
                  <ImmunizationDash />
                </ProtectedRoute>
              } />
              <Route path="vital-signs" element={
                <ProtectedRoute requiredModule="vital-signs" requiredAction="can_view">
                  <VitalSignsDash />
                </ProtectedRoute>
              } />
              <Route path="reports/:moduleSlug" element={<ModuleReportRoute />} />
              <Route path="report-targets/:moduleSlug" element={<ModuleTargetRoute />} />
            </Route>

            {/* Admin Portal Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="users/from-request/:id" element={<ProvisionRequestedUser />} />
              <Route path="support" element={<SupportQueue />} />
              <Route path="modules" element={<ModuleManagement />} />
              <Route path="schools" element={<SchoolManagement />} />
              <Route path="invitations" element={<InvitationGovernance />} />
              <Route path="audit-logs" element={<AuditLogBrowser />} />
              <Route path="report-targets" element={<ReportTargetPage />} />
              <Route path="settings" element={<SystemSettings />} />
            </Route>

            {/* 404 Fallback */}
            <Route
              path="*"
              element={
                <div className="p-12 text-center min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-surface-dark">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">404: Page Not Found</h2>
                  <button
                    onClick={() => (window.location.href = '/')}
                    className="text-teal-600 dark:text-teal-400 font-bold underline bg-transparent border-none cursor-pointer hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                  >
                    Go Back Home
                  </button>
                </div>
              }
            />
          </Routes>
        </Router>
      </MockDataProvider>
    </AuthProvider>
  );
};

export default App;
