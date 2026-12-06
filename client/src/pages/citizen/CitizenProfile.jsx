import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { CheckCircle2, Settings, AlertCircle } from 'lucide-react';

export default function CitizenProfile() {
  const { user, updateUserState } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || 'Greater Noida',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      const res = await api.patch('/auth/profile', formData);
      updateUserState(res.data.user);
      setSavedMsg('Profile saved.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="Profile"
        subtitle="Citizen account"
        variant="civic"
        rightSlot={
          <Link
            to="/citizen/settings"
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </Link>
        }
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-lg">
        {savedMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{savedMsg}</span>
          </div>
        )}
        {error && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3.5 shadow-2xs">
          <div className="civic-field">
            <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              autoComplete="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="profile-email" className="block text-xs font-bold text-slate-700 mb-1">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              readOnly
              value={user?.email || ''}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="profile-phone" className="block text-xs font-bold text-slate-700 mb-1">
              Phone
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 9876543210"
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="profile-city" className="block text-xs font-bold text-slate-700 mb-1">
              City
            </label>
            <input
              id="profile-city"
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="Greater Noida"
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
