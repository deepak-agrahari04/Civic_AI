import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCheck, Shield, Users, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login, quickLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role === 'officer') navigate('/authority/dashboard');
      else if (loggedInUser.role === 'admin') navigate('/admin/dashboard');
      else navigate('/citizen/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await quickLogin(role);
      if (loggedInUser.role === 'officer') navigate('/authority/dashboard');
      else if (loggedInUser.role === 'admin') navigate('/admin/dashboard');
      else navigate('/citizen/dashboard');
    } catch (err) {
      setError('Quick login failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md mx-auto space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-tr from-civic-700 to-sky-500 rounded-2xl mx-auto flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Sign in to CivicAI</h2>
          <p className="text-xs text-slate-500">
            Access citizen reporting, authority triage, or city management
          </p>
        </div>

        {/* 1-Click Demo Evaluation Box */}
        <div className="bg-sky-50/80 border border-sky-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-950 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-civic-600" />
              1-Click Demo Sign-in
            </span>
            <span className="text-[10px] font-semibold text-sky-700 bg-sky-200/60 px-2 py-0.5 rounded-full">
              Demo Script
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            Click any persona below to authenticate with pre-seeded demo credentials:
          </p>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('citizen')}
              disabled={loading}
              className="p-2.5 bg-white hover:bg-sky-100/60 border border-sky-200 rounded-xl text-center transition-all group shadow-xs hover:border-civic-400"
            >
              <Users className="w-4 h-4 text-civic-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-slate-800">Citizen</div>
              <div className="text-[10px] text-slate-400">Aditi Sharma</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('officer')}
              disabled={loading}
              className="p-2.5 bg-white hover:bg-sky-100/60 border border-sky-200 rounded-xl text-center transition-all group shadow-xs hover:border-civic-400"
            >
              <UserCheck className="w-4 h-4 text-purple-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-slate-800">Officer</div>
              <div className="text-[10px] text-slate-400">Insp. Rajesh</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              disabled={loading}
              className="p-2.5 bg-white hover:bg-sky-100/60 border border-sky-200 rounded-xl text-center transition-all group shadow-xs hover:border-civic-400"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-slate-800">Admin</div>
              <div className="text-[10px] text-slate-400">Commissioner</div>
            </button>
          </div>
        </div>

        {/* Regular Login Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@civicai.org"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-xs text-civic-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-lg text-sm transition-colors shadow-xs flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Don't have an account?{' '}
            <Link to="/register" className="text-civic-600 font-bold hover:underline">
              Create citizen account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
