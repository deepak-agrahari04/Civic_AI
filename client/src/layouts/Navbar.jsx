import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Bell, LogOut, ArrowRightLeft, Menu, X, Settings, Train } from 'lucide-react';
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
      api
        .get('/notifications')
        .then((res) => {
          if (res.data && res.data.unreadCount !== undefined) {
            setUnreadCount(res.data.unreadCount);
          }
        })
        .catch(() => {});
    } else {
      setUnreadCount(0);
    }
  }, [user, location.pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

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

  const isPublicRoute = !location.pathname.startsWith('/citizen') && !location.pathname.startsWith('/authority') && !location.pathname.startsWith('/admin');

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40" ref={menuRef}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-13 sm:h-14">
          {/* Brand Logo */}
          <Link to={user ? `/${user.role === 'officer' ? 'authority' : user.role}/dashboard` : '/'} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-civic-700 flex items-center justify-center text-white flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-900 tracking-tight text-base">
              Civic<span className="text-civic-700">AI</span>
            </span>
          </Link>

          {/* Desktop Public Links (on public pages) */}
          {isPublicRoute && (
            <div className="hidden md:flex items-center gap-1 text-xs font-semibold">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About' },
                { to: '/how-it-works', label: 'How it works' },
                { to: '/features', label: 'Features' },
                { to: '/contact', label: 'Contact' },
                { to: '/travel', label: 'Travel AI', icon: Train },
              ].map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                      active
                        ? 'bg-civic-50 text-civic-700 font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Desktop Quick Demo Role Switcher */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px]">
            <span className="text-slate-500 px-1.5 flex items-center gap-1 font-medium">
              <ArrowRightLeft className="w-3 h-3 text-slate-400" />
              Demo:
            </span>
            {['citizen', 'officer', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSwitch(role)}
                disabled={isSwitching}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all capitalize ${
                  user?.role === role
                    ? 'bg-white text-civic-700 shadow-2xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Right Utilities */}
          <div className="hidden sm:flex items-center gap-1.5">
            {user ? (
              <>
                {user.role === 'citizen' && (
                  <>
                    <Link
                      to="/citizen/notifications"
                      className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      title="Notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/citizen/settings"
                      className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      title="Settings"
                    >
                      <Settings className="w-4 h-4" />
                    </Link>
                  </>
                )}

                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <Link
                    to={`/${user.role === 'officer' ? 'authority' : user.role}/${user.role === 'admin' ? 'settings' : 'profile'}`}
                    className="flex items-center gap-2 hover:opacity-80"
                  >
                    <div className="w-7 h-7 rounded-full bg-civic-100 text-civic-700 font-bold flex items-center justify-center text-xs border border-civic-200">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <div className="hidden md:flex flex-col text-left">
                      <span className="text-xs font-bold text-slate-800 leading-tight">{user.name}</span>
                      <span className="text-[10px] uppercase font-bold text-civic-700 tracking-wider leading-tight">
                        {user.role}
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50"
                    title="Log out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-bold px-3 py-1.5 text-slate-700 hover:text-civic-700 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold px-3.5 py-1.5 bg-civic-700 hover:bg-civic-800 text-white rounded-lg transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Top-Right Actions */}
          <div className="flex sm:hidden items-center gap-1">
            {user?.role === 'citizen' && (
              <>
                <Link
                  to="/citizen/notifications"
                  className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/citizen/settings"
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                  aria-label="Settings"
                >
                  <Settings className="w-4 h-4" />
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle quick menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white shadow-lg">
          <div className="px-4 py-3 space-y-3">
            {user && (
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-civic-100 text-civic-700 font-bold flex items-center justify-center text-xs border border-civic-200">
                    {user.name?.charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{user.name}</div>
                    <div className="text-[10px] uppercase font-bold text-civic-700 tracking-wider">{user.role}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-lg"
                >
                  Log out
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 text-xs">
              <Link to="/how-it-works" className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                How it works
              </Link>
              <Link to="/travel" className="px-2.5 py-1.5 rounded-lg bg-civic-50 text-civic-700 font-semibold flex items-center gap-1">
                <Train className="w-3.5 h-3.5" /> Travel AI
              </Link>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <ArrowRightLeft className="w-3 h-3" /> Demo Switch
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['citizen', 'officer', 'admin'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleSwitch(role)}
                    disabled={isSwitching}
                    className={`py-2 rounded-lg text-xs font-bold capitalize ${
                      user?.role === role
                        ? 'bg-civic-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
