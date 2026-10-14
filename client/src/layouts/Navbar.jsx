import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Bell, LogOut, ArrowRightLeft, Menu, X, ChevronDown } from 'lucide-react';
import api from '../services/api';

export default function Navbar() {
  const { user, logout, quickLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (user) {
      api.get('/notifications')
        .then((res) => {
          if (res.data && res.data.unreadCount !== undefined) {
            setUnreadCount(res.data.unreadCount);
          }
        })
        .catch(() => {});
    }
  }, [user, location.pathname]);

  // Close menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleRoleSwitch = async (targetRole) => {
    setIsSwitching(true);
    try {
      await quickLogin(targetRole);
      if (targetRole === 'citizen') navigate('/citizen/dashboard');
      else if (targetRole === 'officer') navigate('/authority/dashboard');
      else if (targetRole === 'admin') navigate('/admin/dashboard');
    } catch (e) {
      console.error('Role switch failed:', e);
    } finally {
      setIsSwitching(false);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm" ref={menuRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to={user ? `/${user.role}/dashboard` : '/'} className="flex items-center space-x-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-civic-700 to-sky-500 flex items-center justify-center text-white shadow-sm flex-shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 tracking-tight text-base sm:text-lg leading-tight">
                  Civic<span className="text-civic-600">AI</span>
                </span>
                <span className="hidden sm:block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  Municipal Intelligence
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop: Quick Persona Switcher */}
          <div className="hidden lg:flex items-center space-x-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 text-xs">
            <span className="text-slate-500 px-2 flex items-center gap-1 font-medium">
              <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400" />
              Demo Switch:
            </span>
            {['citizen', 'officer', 'admin'].map((role) => (
              <button
                key={role}
                onClick={() => handleRoleSwitch(role)}
                disabled={isSwitching}
                className={`px-3 py-1 rounded-lg font-semibold transition-all capitalize ${
                  user?.role === role
                    ? 'bg-white text-civic-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>

          {/* Desktop Right: Notifications + User */}
          <div className="hidden sm:flex items-center space-x-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'citizen' ? '/citizen/notifications' : `/${user.role}/dashboard`}
                  className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-civic-100 text-civic-700 font-bold flex items-center justify-center text-xs border border-civic-200">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 line-clamp-1">{user.name}</span>
                    <span className="text-[10px] uppercase font-bold text-civic-600 tracking-wider">
                      {user.role}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-xs font-bold px-3 py-1.5 text-slate-700 hover:text-civic-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold px-3.5 py-1.5 bg-civic-600 hover:bg-civic-700 text-white rounded-lg shadow-sm transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile: Bell + Hamburger */}
          <div className="flex sm:hidden items-center gap-1">
            {user && (
              <Link
                to={user.role === 'citizen' ? '/citizen/notifications' : `/${user.role}/dashboard`}
                className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white shadow-lg">
          <div className="px-4 py-3 space-y-3">
            {/* User info */}
            {user && (
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-full bg-civic-100 text-civic-700 font-bold flex items-center justify-center text-sm border border-civic-200">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{user.name}</div>
                  <div className="text-[11px] uppercase font-bold text-civic-600 tracking-wider">{user.role}</div>
                </div>
              </div>
            )}

            {/* Demo Role Switcher */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                <ArrowRightLeft className="w-3 h-3" /> Demo Switch
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['citizen', 'officer', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => handleRoleSwitch(role)}
                    disabled={isSwitching}
                    className={`py-2 rounded-lg text-xs font-bold capitalize transition-all ${
                      user?.role === role
                        ? 'bg-civic-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Auth actions */}
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 mt-1 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  className="flex-1 text-center py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center py-2.5 text-xs font-bold text-white bg-civic-600 hover:bg-civic-700 rounded-xl transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
