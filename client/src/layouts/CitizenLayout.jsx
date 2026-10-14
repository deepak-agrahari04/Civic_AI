import React from 'react';
import { Outlet, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { LayoutDashboard, PlusCircle, ListTodo, MapPin, Bell, UserCircle } from 'lucide-react';

const citizenNavLinks = [
  { to: '/citizen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/citizen/report', label: 'Report Issue', icon: PlusCircle, highlight: true },
  { to: '/citizen/complaints', label: 'My Complaints', icon: ListTodo },
  { to: '/citizen/map', label: 'City Map', icon: MapPin },
  { to: '/citizen/notifications', label: 'Notifications', icon: Bell },
  { to: '/citizen/profile', label: 'Profile', icon: UserCircle },
];

export default function CitizenLayout() {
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Desktop Sub-Navigation (Hidden on Mobile, as MobileBottomNav handles it) */}
      <div className="hidden sm:block bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 overflow-x-auto py-2 scrollbar-none">
            {citizenNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/citizen/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? item.highlight
                          ? 'bg-civic-600 text-white shadow-xs'
                          : 'bg-civic-50 text-civic-700'
                        : item.highlight
                        ? 'bg-civic-100 text-civic-800 hover:bg-civic-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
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
