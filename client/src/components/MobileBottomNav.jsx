import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  ListTodo,
  MapPin,
  Bell,
  Inbox,
  UserCheck,
  BarChart3,
  Flame,
  Cpu,
  ShieldAlert,
  Users,
  Home,
  HelpCircle,
  Sparkles,
  User,
} from 'lucide-react';
import api from '../services/api';

export default function MobileBottomNav({ unreadCount: externalUnreadCount }) {
  const { user } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(externalUnreadCount || 0);

  useEffect(() => {
    if (user && externalUnreadCount === undefined) {
      api.get('/notifications')
        .then((res) => {
          if (res.data && res.data.unreadCount !== undefined) {
            setUnreadCount(res.data.unreadCount);
          }
        })
        .catch(() => {});
    }
  }, [user, location.pathname, externalUnreadCount]);

  // Determine items based on user role
  let navItems = [];

  if (user?.role === 'citizen') {
    navItems = [
      { to: '/citizen/dashboard', label: 'Home', icon: LayoutDashboard },
      { to: '/citizen/map', label: 'Map', icon: MapPin },
      { to: '/citizen/report', label: 'Report', icon: PlusCircle, isAction: true },
      { to: '/citizen/complaints', label: 'Reports', icon: ListTodo },
      { to: '/citizen/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
    ];
  } else if (user?.role === 'officer') {
    navItems = [
      { to: '/authority/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/authority/complaints', label: 'Queue', icon: Inbox },
      { to: '/authority/assignments', label: 'My Work', icon: UserCheck },
      { to: '/authority/map', label: 'Map', icon: MapPin },
      { to: '/authority/analytics', label: 'Metrics', icon: BarChart3 },
    ];
  } else if (user?.role === 'admin') {
    navItems = [
      { to: '/admin/dashboard', label: 'KPIs', icon: LayoutDashboard },
      { to: '/admin/complaints', label: 'Tickets', icon: ShieldAlert },
      { to: '/admin/analytics', label: 'Hotspots', icon: Flame },
      { to: '/admin/ai-monitor', label: 'AI Health', icon: Cpu },
      { to: '/admin/users', label: 'Roster', icon: Users },
    ];
  } else {
    // Guest / Public
    navItems = [
      { to: '/', label: 'Home', icon: Home },
      { to: '/how-it-works', label: 'Workflow', icon: HelpCircle },
      { to: '/citizen/report', label: 'Report', icon: PlusCircle, isAction: true },
      { to: '/features', label: 'Features', icon: Sparkles },
      { to: '/login', label: 'Account', icon: User },
    ];
  }

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-safe">
      <div className="grid grid-cols-5 h-14 items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));

          if (item.isAction) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="flex flex-col items-center justify-center -mt-4 active-press focus:outline-none"
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-civic-700 to-sky-500 text-white flex items-center justify-center shadow-md shadow-civic-500/30 ring-3 ring-white">
                  <Icon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <span className="text-[10px] font-bold text-civic-700 mt-0.5 tracking-tight">
                  {item.label}
                </span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center py-1 transition-all relative active-press ${
                isActive
                  ? 'text-civic-600 font-extrabold'
                  : 'text-slate-400 hover:text-slate-600 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[9px] font-extrabold px-1 min-w-[15px] h-[15px] rounded-full flex items-center justify-center shadow-xs">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] tracking-tight mt-0.5 ${isActive ? 'font-bold' : ''}`}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
