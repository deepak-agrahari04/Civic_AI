import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CitizenLayout from './layouts/CitizenLayout';
import AuthorityLayout from './layouts/AuthorityLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import HowItWorks from './pages/public/HowItWorks';
import Features from './pages/public/Features';
import Contact from './pages/public/Contact';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ResetPassword from './pages/public/ResetPassword';
import ForgotPassword from './pages/public/ForgotPassword';

// Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import ReportProblem from './pages/citizen/ReportProblem';
import CitizenComplaints from './pages/citizen/CitizenComplaints';
import CitizenComplaintDetail from './pages/citizen/CitizenComplaintDetail';
import CitizenMap from './pages/citizen/CitizenMap';
import CitizenNotifications from './pages/citizen/CitizenNotifications';
import CitizenProfile from './pages/citizen/CitizenProfile';

// Authority Pages
import AuthorityDashboard from './pages/authority/AuthorityDashboard';
import AuthorityComplaints from './pages/authority/AuthorityComplaints';
import AuthorityComplaintDetail from './pages/authority/AuthorityComplaintDetail';
import AuthorityMap from './pages/authority/AuthorityMap';
import AuthorityAssignments from './pages/authority/AuthorityAssignments';
import AuthorityAnalytics from './pages/authority/AuthorityAnalytics';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHotspots from './pages/admin/AdminHotspots';
import AdminAIMonitor from './pages/admin/AdminAIMonitor';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAuthorities from './pages/admin/AdminAuthorities';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/features" element={<Features />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>

          {/* Citizen Portal */}
          <Route path="/citizen" element={<CitizenLayout />}>
            <Route path="dashboard" element={<CitizenDashboard />} />
            <Route path="report" element={<ReportProblem />} />
            <Route path="complaints" element={<CitizenComplaints />} />
            <Route path="complaints/:id" element={<CitizenComplaintDetail />} />
            <Route path="map" element={<CitizenMap />} />
            <Route path="notifications" element={<CitizenNotifications />} />
            <Route path="profile" element={<CitizenProfile />} />
            <Route path="settings" element={<CitizenProfile />} />
          </Route>

          {/* Authority Portal */}
          <Route path="/authority" element={<AuthorityLayout />}>
            <Route path="dashboard" element={<AuthorityDashboard />} />
            <Route path="complaints" element={<AuthorityComplaints />} />
            <Route path="complaints/:id" element={<AuthorityComplaintDetail />} />
            <Route path="map" element={<AuthorityMap />} />
            <Route path="assignments" element={<AuthorityAssignments />} />
            <Route path="analytics" element={<AuthorityAnalytics />} />
            <Route path="profile" element={<CitizenProfile />} />
          </Route>

          {/* Admin Portal */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="analytics" element={<AdminHotspots />} />
            <Route path="ai-monitor" element={<AdminAIMonitor />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="officers" element={<AdminUsers />} />
            <Route path="authorities" element={<AdminAuthorities />} />
            <Route path="departments" element={<AdminAuthorities />} />
            <Route path="categories" element={<AdminAuthorities />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
