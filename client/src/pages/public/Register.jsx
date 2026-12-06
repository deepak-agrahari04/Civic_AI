import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/PageHeader';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: 'citizen',
      });
      navigate('/citizen/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Create account"
        subtitle="Citizen registration"
        variant="civic"
      />

      <div className="px-4 sm:px-0 max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="civic-field">
              <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700 mb-1">
                Full name
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter full name"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
              <div className="error-msg">Error: Full name is required.</div>
            </div>

            <div className="civic-field">
              <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
              <div className="error-msg">Error: Enter a valid email address.</div>
            </div>

            <div className="civic-field">
              <label htmlFor="reg-phone" className="block text-xs font-bold text-slate-700 mb-1">
                Phone
              </label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                enterKeyHint="next"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Mobile number"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <div className="civic-field">
              <label htmlFor="reg-password" className="block text-xs font-bold text-slate-700 mb-0.5">
                Password
              </label>
              <span id="reg-pw-hint" className="block text-[11px] text-slate-500 mb-1">
                At least 6 characters
              </span>
              <div className="relative">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-describedby="reg-pw-hint"
                  enterKeyHint="next"
                  value={formData.password}
                  onChange={handleChange}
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
              <div className="error-msg">Error: Password must be at least 6 characters.</div>
            </div>

            <div className="civic-field">
              <label htmlFor="reg-confirm" className="block text-xs font-bold text-slate-700 mb-1">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                enterKeyHint="done"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
            >
              {loading ? 'Creating account...' : 'Register'}
            </button>

            <Link
              to="/login"
              className="w-full py-2.5 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl transition-colors flex items-center justify-center"
            >
              I already have an account
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
