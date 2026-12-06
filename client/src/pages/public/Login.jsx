import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/PageHeader';
import { Eye, EyeOff, AlertCircle, Users, UserCheck, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login, quickLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigateByRole = (role) => {
    if (role === 'officer') navigate('/authority/dashboard');
    else if (role === 'admin') navigate('/admin/dashboard');
    else navigate('/citizen/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      navigateByRole(loggedInUser.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await quickLogin(role);
      navigateByRole(loggedInUser.role);
    } catch (err) {
      setError('Demo login failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Welcome back"
        subtitle="Sign in to continue"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="civic-field">
              <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
              <div className="error-msg">Error: Please enter a valid email address.</div>
            </div>

            <div className="civic-field">
              <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 pr-10 py-2.5 text-sm rounded-xl border border-slate-300"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="error-msg">Error: Password is required.</div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <Link
              to="/register"
              className="w-full py-2.5 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl transition-colors flex items-center justify-center"
            >
              Create an account
            </Link>
          </form>

          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/forgot-password"
              className="flex items-center justify-between text-xs text-slate-600 hover:text-civic-700 py-1"
            >
              <span className="font-semibold text-slate-800">Forgot password?</span>
              <span className="text-civic-700 font-semibold">Reset it by email</span>
            </Link>
          </div>
        </div>

        {/* 1-Click Demo Sign-In */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Quick Demo Access
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('citizen')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-civic-500 hover:bg-civic-50 text-center transition-colors"
            >
              <Users className="w-4 h-4 text-civic-700 mx-auto mb-1" />
              <div className="text-xs font-bold text-slate-800">Citizen</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('officer')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-authority-600 hover:bg-authority-50 text-center transition-colors"
            >
              <UserCheck className="w-4 h-4 text-authority-700 mx-auto mb-1" />
              <div className="text-xs font-bold text-slate-800">Officer</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-slate-500 hover:bg-slate-100 text-center transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-admin-700 mx-auto mb-1" />
              <div className="text-xs font-bold text-slate-800">Admin</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
