import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ModalDialog from './ModalDialog';
import {
  Home,
  Info,
  Sparkles,
  Mail,
  LogIn,
  ListTodo,
  PlusCircle,
  MapPin,
  User,
  Inbox,
  BarChart3,
  Users,
  MoreHorizontal,
  Shield,
  Building2,
  Layers,
  Tag,
  Cpu,
  Sliders,
  UserCheck,
} from 'lucide-react';

export default function MobileBottomNav({ portal = 'public' }) {
  const { user } = useAuth();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  let activeColor = 'text-civic-700 font-bold';
  let navItems = [];

  if (portal === 'citizen') {
    navItems = [
      { to: '/citizen/dashboard', label: 'Home', icon: Home, exact: true },
      { to: '/citizen/complaints', label: 'My cases', icon: ListTodo },
      { to: '/citizen/report', label: 'Report', icon: PlusCircle },
      { to: '/citizen/map', label: 'Map', icon: MapPin },
      { to: '/citizen/profile', label: 'Profile', icon: User },
    ];
  } else if (portal === 'authority') {
    activeColor = 'text-authority-700 font-bold';
    navItems = [
      { to: '/authority/dashboard', label: 'Home', icon: Home, exact: true },
      { to: '/authority/complaints', label: 'Queue', icon: Inbox },
      { to: '/authority/map', label: 'Map', icon: MapPin },
      { to: '/authority/analytics', label: 'Stats', icon: BarChart3 },
      { to: '/authority/profile', label: 'Profile', icon: User },
    ];
  } else if (portal === 'admin') {
    activeColor = 'text-slate-900 font-bold';
    navItems = [
      { to: '/admin/dashboard', label: 'Home', icon: Home, exact: true },
      { to: '/admin/complaints', label: 'Cases', icon: Inbox },
      { to: '/admin/users', label: 'People', icon: Users },
      { to: '/admin/analytics', label: 'Stats', icon: BarChart3 },
      { key: 'more', label: 'More', icon: MoreHorizontal, isMore: true },
    ];
  } else {
    navItems = [
      { to: '/', label: 'Home', icon: Home, exact: true },
      { to: '/about', label: 'About', icon: Info },
      { to: '/features', label: 'Features', icon: Sparkles },
      { to: '/contact', label: 'Contact', icon: Mail },
      {
        to: user ? `/${user.role === 'officer' ? 'authority' : user.role}/dashboard` : '/login',
        label: user ? 'Portal' : 'Login',
        icon: LogIn,
      },
    ];
  }

  const adminMoreLinks = [
    { to: '/admin/officers', label: 'Officers', desc: '48 officers roster & duty status', icon: UserCheck },
    { to: '/admin/authorities', label: 'Authorities', desc: 'Municipal & water bodies', icon: Shield },
    { to: '/admin/departments', label: 'Departments', desc: 'Routing targets & SLAs', icon: Building2 },
    { to: '/admin/categories', label: 'Categories', desc: 'Mapped routing rules', icon: Tag },
    { to: '/admin/ai-monitor', label: 'AI monitor', desc: 'Model analyses & telemetry', icon: Cpu },
    { to: '/admin/settings', label: 'System settings', desc: 'SLAs, radius & mock toggles', icon: Sliders },
  ];

  const isAdminMoreActive = [
    '/admin/officers',
    '/admin/authorities',
    '/admin/departments',
    '/admin/categories',
    '/admin/ai-monitor',
    '/admin/settings',
  ].some((p) => location.pathname.startsWith(p));

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(15,23,42,0.05)] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.isMore) {
              return (
                <button
                  key="more"
                  type="button"
                  onClick={() => setMoreOpen(true)}
                  className={`flex flex-col items-center justify-center py-1 transition-colors active-press ${
                    isAdminMoreActive ? activeColor : 'text-slate-400 hover:text-slate-700 font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span className="text-[10px] tracking-tight">{item.label}</span>
                </button>
              );
            }

            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname === item.to || location.pathname.startsWith(item.to + '/');

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center py-1 transition-colors active-press ${
                  isActive ? activeColor : 'text-slate-400 hover:text-slate-700 font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] tracking-tight truncate max-w-full px-0.5">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Admin "More" Modal Menu */}
      <ModalDialog
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Admin sections"
        subtitle="Additional governance and configuration tools"
      >
        <div className="divide-y divide-slate-100">
          {adminMoreLinks.map((lnk) => {
            const Icon = lnk.icon;
            return (
              <Link
                key={lnk.to}
                to={lnk.to}
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 py-3 hover:bg-slate-50 rounded-lg px-2 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">{lnk.label}</div>
                  <div className="text-xs text-slate-500">{lnk.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </ModalDialog>
    </>
  );
}
