import React from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { Home, Inbox, MapPin, UserCheck, BarChart3, User } from 'lucide-react';

const authorityNavLinks = [
  { to: '/authority/dashboard', label: 'Home', icon: Home, exact: true },
  { to: '/authority/complaints', label: 'Queue', icon: Inbox },
  { to: '/authority/map', label: 'Map', icon: MapPin },
  { to: '/authority/assignments', label: 'Assignments', icon: UserCheck },
  { to: '/authority/analytics', label: 'Stats', icon: BarChart3 },
  { to: '/authority/profile', label: 'Profile', icon: User },
];

export default function AuthorityLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f3f5f4]">
        <div className="w-8 h-8 border-4 border-authority-700 border-t-transparent rounded-full animate-spin" />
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
    <div className="min-h-screen flex flex-col bg-[#f3f5f4]">
      <Navbar />

      {/* Desktop Sub-Navigation */}
      <div className="hidden sm:block bg-white border-b border-slate-200 sticky top-14 z-30">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {authorityNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-authority-700 text-white'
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
      <MobileBottomNav portal="authority" />
    </div>
  );
}
