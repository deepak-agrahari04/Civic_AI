import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import SwitchToggle from '../../components/SwitchToggle';
import { CheckCircle2 } from 'lucide-react';

export default function AuthorityProfile() {
  const { user, updateUserState, logout } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [onDuty, setOnDuty] = useState(true);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (user) {
      setPhone(user.phone || '');
      setCity(user.city || 'Greater Noida');
      setOnDuty(user.onDuty !== false);
    }

    api
      .get('/complaints', { params: { scope: 'assigned_to_me', limit: 100 } })
      .then((res) => {
        const list = res.data.data || [];
        const resolved = list.filter((c) => ['RESOLVED', 'CITIZEN_VERIFICATION', 'CLOSED'].includes(c.status)).length;
        setResolvedCount(resolved);
      })
      .catch(() => {});
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await api.patch('/auth/profile', { phone, city, onDuty });
      updateUserState(res.data.user);
      setSavedMsg('Profile saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Officer profile"
        subtitle="Field officer"
        variant="authority"
      />

      <div className="px-4 sm:px-0 space-y-3 max-w-lg">
        {savedMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{savedMsg}</span>
          </div>
        )}

        {/* Officer header card */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-900">{user?.name || 'Officer'}</div>
            <div className="text-xs text-slate-500">
              {user?.department?.name || 'Roads department'}
            </div>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              onDuty
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {onDuty ? 'On duty' : 'On leave'}
          </span>
        </div>

        {/* Jurisdiction */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-0.5">
          <div className="text-xs text-slate-500">Jurisdiction</div>
          <div className="text-sm font-bold text-slate-900">
            {user?.authority?.name || city || 'Greater Noida, demo zone'}
          </div>
        </div>

        {/* Resolved this month */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-0.5">
          <div className="text-xs text-slate-500">Resolved cases</div>
          <div className="text-sm font-bold text-slate-900">{resolvedCount} complaints</div>
        </div>

        {/* Contact & Duty Form */}
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-2xs">
          <h2 className="text-xs font-bold text-slate-700">Contact & availability</h2>

          <SwitchToggle
            label="On duty status"
            description="Available for new field assignments"
            checked={onDuty}
            onChange={setOnDuty}
          />

          <div className="civic-field">
            <label htmlFor="off-email" className="block text-xs font-bold text-slate-700 mb-1">
              Email
            </label>
            <input
              id="off-email"
              type="email"
              readOnly
              value={user?.email || ''}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="off-phone" className="block text-xs font-bold text-slate-700 mb-1">
              Phone
            </label>
            <input
              id="off-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-authority-700 hover:bg-authority-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 bg-white hover:bg-slate-50 text-authority-700 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
