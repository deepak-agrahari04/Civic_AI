import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { CheckCircle2 } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(
        res.data.message ||
          'If an account exists with this email, password reset instructions have been sent.'
      );
    } catch {
      setMessage('If an account exists with this email, password reset instructions have been sent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Forgot password"
        subtitle="We will email you a reset link"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-3 max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
          {message ? (
            <div className="space-y-3">
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
              <Link
                to="/login"
                className="w-full py-2.5 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl flex items-center justify-center"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="civic-field">
                <label htmlFor="forgot-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Registered email
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="done"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
                <div className="error-msg">Error: Please enter a valid email address.</div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
              >
                {loading ? 'Sending...' : 'Send reset link'}
              </button>

              <Link
                to="/login"
                className="w-full py-2.5 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl flex items-center justify-center"
              >
                Back to sign in
              </Link>
            </form>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-500">
          For security, the same message appears whether or not the email is registered.
        </div>
      </div>
    </div>
  );
}
