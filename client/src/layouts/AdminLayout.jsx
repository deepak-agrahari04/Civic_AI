import React from 'react';
import { Outlet, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { LayoutDashboard, Users, Flame, Cpu, Building2, Sliders, ShieldAlert } from 'lucide-react';

const adminNavLinks = [
  { to: '/admin/dashboard', label: 'City KPIs', icon: LayoutDashboard },
  { to: '/admin/analytics', label: 'Hotspots', icon: Flame },
  { to: '/admin/ai-monitor', label: 'AI Telemetry', icon: Cpu },
  { to: '/admin/complaints', label: 'All Complaints', icon: ShieldAlert },
  { to: '/admin/users', label: 'Users & Officers', icon: Users },
  { to: '/admin/authorities', label: 'Departments', icon: Building2 },
  { to: '/admin/settings', label: 'Settings', icon: Sliders },
];

export default function AdminLayout() {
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

  if (user.role !== 'admin') {
    return <Navigate to="/citizen/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Desktop Sub-Navigation */}
      <div className="hidden sm:block bg-slate-950 text-slate-300 border-b border-slate-800 sticky top-14 sm:top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 overflow-x-auto py-2 scrollbar-none">
            <span className="hidden lg:flex items-center gap-1.5 text-xs text-amber-400 font-bold px-2.5 py-1 bg-amber-950/60 rounded-md border border-amber-800/50 mr-2 whitespace-nowrap">
              Admin Command Center
            </span>
            {adminNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-slate-900'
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
