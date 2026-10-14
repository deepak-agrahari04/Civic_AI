import React from 'react';
import { Outlet, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { LayoutDashboard, Inbox, UserCheck, MapPin, BarChart3, Shield } from 'lucide-react';

const authorityNavLinks = [
  { to: '/authority/dashboard', label: 'Triage Overview', icon: LayoutDashboard },
  { to: '/authority/complaints', label: 'Complaints Queue', icon: Inbox },
  { to: '/authority/assignments', label: 'My Assigned Work', icon: UserCheck },
  { to: '/authority/map', label: 'Jurisdiction Map', icon: MapPin },
  { to: '/authority/analytics', label: 'Hotspots & Metrics', icon: BarChart3 },
];

export default function AuthorityLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-civic-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'officer' && user.role !== 'admin') {
    return <Navigate to="/citizen/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Desktop Sub-Navigation */}
      <div className="hidden sm:block bg-slate-900 text-slate-300 border-b border-slate-800 sticky top-14 sm:top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 overflow-x-auto py-2 scrollbar-none">
            <span className="hidden lg:flex items-center gap-1.5 text-xs text-sky-400 font-bold px-2.5 py-1 bg-sky-950/60 rounded-md border border-sky-800/50 mr-2 whitespace-nowrap">
              <Shield className="w-3.5 h-3.5" />
              Authority Portal
            </span>
            {authorityNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/authority/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-civic-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content with safe bottom padding for mobile app nav bar */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-8">
        <Outlet />
      </main>

      <div className="hidden sm:block">
        <Footer />
      </div>

      {/* Mobile App Bottom Tab Bar */}
      <MobileBottomNav />
    </div>
  );
}
