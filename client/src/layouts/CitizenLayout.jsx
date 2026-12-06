import React from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { Home, ListTodo, PlusCircle, MapPin, Bell, User, Settings } from 'lucide-react';

const citizenNavLinks = [
  { to: '/citizen/dashboard', label: 'Home', icon: Home, exact: true },
  { to: '/citizen/complaints', label: 'My cases', icon: ListTodo },
  { to: '/citizen/report', label: 'Report', icon: PlusCircle },
  { to: '/citizen/map', label: 'Map', icon: MapPin },
  { to: '/citizen/notifications', label: 'Notifications', icon: Bell },
  { to: '/citizen/profile', label: 'Profile', icon: User },
  { to: '/citizen/settings', label: 'Settings', icon: Settings },
];

export default function CitizenLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f3f5f4]">
        <div className="w-8 h-8 border-4 border-civic-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f5f4]">
      <Navbar />

      {/* Desktop Sub-Navigation */}
      <div className="hidden sm:block bg-white border-b border-slate-200 sticky top-14 z-30">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {citizenNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-civic-700 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 w-full max-w-5xl mx-auto sm:px-6 sm:py-6 pb-20 sm:pb-10">
        <Outlet />
      </main>

      <Footer />
      <MobileBottomNav portal="citizen" />
    </div>
  );
}
