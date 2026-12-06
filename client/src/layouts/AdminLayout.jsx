import React from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import {
  Home,
  Users,
  UserCheck,
  Shield,
  Building2,
  Tag,
  Inbox,
  BarChart3,
  Cpu,
  Sliders,
} from 'lucide-react';

const adminNavLinks = [
  { to: '/admin/dashboard', label: 'Home', icon: Home, exact: true },
  { to: '/admin/complaints', label: 'Cases', icon: Inbox },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/officers', label: 'Officers', icon: UserCheck },
  { to: '/admin/authorities', label: 'Authorities', icon: Shield },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/ai-monitor', label: 'AI monitor', icon: Cpu },
  { to: '/admin/settings', label: 'Settings', icon: Sliders },
];

export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f3f5f4]">
        <div className="w-8 h-8 border-4 border-admin-700 border-t-transparent rounded-full animate-spin" />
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
    <div className="min-h-screen flex flex-col bg-[#f3f5f4]">
      <Navbar />

      {/* Desktop Sub-Navigation (covers all 10 admin pages) */}
      <div className="hidden sm:block bg-white border-b border-slate-200 sticky top-14 z-30">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {adminNavLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-admin-700 text-white'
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
      <MobileBottomNav portal="admin" />
    </div>
  );
}
