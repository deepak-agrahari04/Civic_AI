import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import SwitchToggle from '../../components/SwitchToggle';
import { Check, LogOut } from 'lucide-react';

export default function AdminSettings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [settings, setSettings] = useState({
    slaCriticalHours: 12,
    slaHighHours: 48,
    slaMediumHours: 96,
    autoEscalation: true,
    duplicateRadiusMeters: 300,
    hotspotRadiusMeters: 500,
    uploadLimitMb: 25,
    mockGovernmentIntegration: true,
    requireCitizenVerificationBeforeClosure: true,
  });

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => {
        if (res.data?.data) {
          setSettings((prev) => ({ ...prev, ...res.data.data }));
        }
      })
      .catch((err) => console.error('Failed to load system settings:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSavedBanner(false);
    try {
      const payload = {
        slaCriticalHours: Number(settings.slaCriticalHours) || 12,
        slaHighHours: Number(settings.slaHighHours) || 48,
        slaMediumHours: Number(settings.slaMediumHours) || 96,
        autoEscalation: Boolean(settings.autoEscalation),
        duplicateRadiusMeters: Number(settings.duplicateRadiusMeters) || 300,
        hotspotRadiusMeters: Number(settings.hotspotRadiusMeters) || 500,
        uploadLimitMb: Number(settings.uploadLimitMb) || 25,
        mockGovernmentIntegration: Boolean(settings.mockGovernmentIntegration),
        requireCitizenVerificationBeforeClosure: Boolean(
          settings.requireCitizenVerificationBeforeClosure
        ),
      };
      const res = await api.patch('/admin/settings', payload);
      if (res.data?.data) {
        setSettings((prev) => ({ ...prev, ...res.data.data }));
      }
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not save system settings.');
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
        eyebrow="CIVICAI · ADMIN"
        title="System settings"
        subtitle="Admin only"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading settings...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            {savedBanner && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-700" />
                <span>System settings saved.</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            {/* SLA for High Severity */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
              <label htmlFor="sla-high" className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900">SLA for high severity</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Hours before automatic overdue warning
                </div>
              </label>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <input
                  id="sla-high"
                  name="slaHighHours"
                  type="number"
                  min={1}
                  max={720}
                  required
                  value={settings.slaHighHours}
                  onChange={(e) =>
                    setSettings({ ...settings, slaHighHours: e.target.value })
                  }
                  className="w-20 px-2.5 py-1.5 text-right bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900"
                />
                <span className="text-xs text-slate-500 font-medium">hours</span>
              </div>
            </div>

            {/* Auto Escalation */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <SwitchToggle
                id="auto-escalation-switch"
                label="Auto escalation"
                description="After SLA breach"
                checked={settings.autoEscalation}
                onChange={(val) => setSettings({ ...settings, autoEscalation: val })}
              />
            </div>

            {/* Duplicate Search Radius */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
              <label htmlFor="dup-radius" className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900">Duplicate search radius</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Spatial clustering proximity window
                </div>
              </label>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <input
                  id="dup-radius"
                  name="duplicateRadiusMeters"
                  type="number"
                  min={50}
                  max={5000}
                  required
                  value={settings.duplicateRadiusMeters}
                  onChange={(e) =>
                    setSettings({ ...settings, duplicateRadiusMeters: e.target.value })
                  }
                  className="w-20 px-2.5 py-1.5 text-right bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900"
                />
                <span className="text-xs text-slate-500 font-medium">metres</span>
              </div>
            </div>

            {/* Upload Limit */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
              <label htmlFor="upload-limit" className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900">Upload limit</div>
                <div className="text-xs text-slate-500 mt-0.5">MB per evidence file</div>
              </label>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <input
                  id="upload-limit"
                  name="uploadLimitMb"
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={settings.uploadLimitMb}
                  onChange={(e) =>
                    setSettings({ ...settings, uploadLimitMb: e.target.value })
                  }
                  className="w-20 px-2.5 py-1.5 text-right bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900"
                />
                <span className="text-xs text-slate-500 font-medium">MB</span>
              </div>
            </div>

            {/* Government Integration */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <SwitchToggle
                id="gov-integration-switch"
                label="Government integration"
                description="Mock service"
                checked={settings.mockGovernmentIntegration}
                onChange={(val) =>
                  setSettings({ ...settings, mockGovernmentIntegration: val })
                }
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-sm font-bold transition-colors disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save settings'}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
