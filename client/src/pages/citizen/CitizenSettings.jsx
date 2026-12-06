import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import SwitchToggle from '../../components/SwitchToggle';
import ModalDialog from '../../components/ModalDialog';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function CitizenSettings() {
  const { user, updateUserState, logout } = useAuth();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState({
    statusUpdates: true,
    officerComments: true,
    locationAccess: true,
    evidenceVisibility: 'officials',
    language: 'en',
  });
  const [savedMsg, setSavedMsg] = useState('');

  // Change password dialog
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (user?.preferences) {
      setPrefs((prev) => ({ ...prev, ...user.preferences }));
    }
  }, [user]);

  const updatePref = async (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      const res = await api.patch('/auth/profile', { preferences: next });
      updateUserState(res.data.user);
      setSavedMsg('Settings updated.');
      setTimeout(() => setSavedMsg(''), 2000);
    } catch (err) {
      console.error('Failed to save preference:', err);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (pwForm.newPassword.length < 6) {
      return setPwError('New password must be at least 6 characters.');
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwError('New passwords do not match.');
    }
    setPwLoading(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwSuccess('Password updated.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPwOpen(false), 1200);
    } catch (err) {
      setPwError(err.response?.data?.message || 'Could not update password.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="Settings"
        subtitle="Privacy and alerts"
        variant="civic"
        backTo="/citizen/profile"
        backLabel="Profile"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-lg">
        {savedMsg && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{savedMsg}</span>
          </div>
        )}

        {/* Notifications */}
        <section className="space-y-2">
          <h2 className="text-xs font-bold text-slate-700">Notifications</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 divide-y divide-slate-100 space-y-2.5 shadow-2xs">
            <SwitchToggle
              label="Status updates"
              description="Push and email"
              checked={prefs.statusUpdates}
              onChange={(val) => updatePref({ statusUpdates: val })}
            />
            <div className="pt-2.5">
              <SwitchToggle
                label="Officer comments"
                description="Push"
                checked={prefs.officerComments}
                onChange={(val) => updatePref({ officerComments: val })}
              />
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section className="space-y-2">
          <h2 className="text-xs font-bold text-slate-700">Privacy</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 divide-y divide-slate-100 space-y-2.5 shadow-2xs">
            <SwitchToggle
              label="Location access"
              description="Only while reporting"
              checked={prefs.locationAccess}
              onChange={(val) => updatePref({ locationAccess: val })}
            />
            <div className="pt-2.5 flex items-center justify-between gap-3">
              <label htmlFor="evidence-vis" className="text-xs sm:text-sm font-semibold text-slate-900">
                Evidence visibility
              </label>
              <select
                id="evidence-vis"
                value={prefs.evidenceVisibility}
                onChange={(e) => updatePref({ evidenceVisibility: e.target.value })}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700"
              >
                <option value="officials">Assigned officials only</option>
                <option value="anonymized">Anonymized city map</option>
              </select>
            </div>
          </div>
        </section>

        {/* Account */}
        <section className="space-y-2">
          <h2 className="text-xs font-bold text-slate-700">Account</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 divide-y divide-slate-100 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="pref-lang" className="text-xs sm:text-sm font-semibold text-slate-900">
                Language
              </label>
              <select
                id="pref-lang"
                value={prefs.language}
                onChange={(e) => updatePref({ language: e.target.value })}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>
            <div className="pt-2.5">
              <button
                type="button"
                onClick={() => setPwOpen(true)}
                className="w-full text-left flex items-center justify-between py-1 hover:text-civic-700"
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-900">Change password</div>
                  <div className="text-[11px] text-slate-500">Update your sign-in</div>
                </div>
                <span className="text-xs font-bold text-civic-700">Update</span>
              </button>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
        >
          Log out
        </button>
      </div>

      {/* Change Password Modal */}
      <ModalDialog
        open={pwOpen}
        onClose={() => setPwOpen(false)}
        title="Change password"
        subtitle="Update your CivicAI account password"
      >
        <form onSubmit={handlePasswordChange} className="space-y-3">
          {pwError && (
            <div role="alert" className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{pwError}</span>
            </div>
          )}
          {pwSuccess && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{pwSuccess}</span>
            </div>
          )}
          <div className="civic-field">
            <label htmlFor="cur-pw" className="block text-xs font-bold text-slate-700 mb-1">
              Current password
            </label>
            <input
              id="cur-pw"
              type="password"
              required
              autoComplete="current-password"
              autoFocus
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="civic-field">
            <label htmlFor="new-pw" className="block text-xs font-bold text-slate-700 mb-1">
              New password
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="civic-field">
            <label htmlFor="rep-pw" className="block text-xs font-bold text-slate-700 mb-1">
              Confirm new password
            </label>
            <input
              id="rep-pw"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPwOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pwLoading}
              className="px-5 py-2 text-xs font-bold text-white bg-civic-700 rounded-xl"
            >
              {pwLoading ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
