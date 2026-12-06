import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function ResetPassword() {
  const { token: paramToken } = useParams();
  const navigate = useNavigate();

  const [manualToken, setManualToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const effectiveToken = paramToken || manualToken.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!effectiveToken) {
      setError('Reset token is missing. Please open the link sent to your email.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/auth/reset-password/${effectiveToken}`, { password });
      setMessage(res.data.message || 'Password updated successfully.');
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to reset password. The link may be invalid or expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Reset password"
        subtitle="Choose a new password"
        variant="civic"
      />

      <div className="px-4 sm:px-0 max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
          {message ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Password updated</span>
              </div>
              <p>{message}</p>
              <Link to="/login" className="text-civic-700 font-bold hover:underline inline-block pt-1">
                Go to Sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!paramToken && (
                <div className="civic-field">
                  <label htmlFor="reset-token" className="block text-xs font-bold text-slate-700 mb-1">
                    Reset token
                  </label>
                  <input
                    id="reset-token"
                    name="token"
                    type="text"
                    required
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Paste reset token from email"
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                  />
                </div>
              )}

              <div className="civic-field">
                <label htmlFor="reset-pw" className="block text-xs font-bold text-slate-700 mb-1">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="reset-pw"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    aria-describedby="reset-rules"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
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
              </div>

              <div className="civic-field">
                <label htmlFor="reset-confirm" className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm password
                </label>
                <input
                  id="reset-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
              </div>

              <p id="reset-rules" className="text-xs text-slate-500 bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                Use letters, numbers and a symbol.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
              >
                {loading ? 'Updating...' : 'Update password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
