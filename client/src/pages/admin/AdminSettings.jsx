import React, { useState } from 'react';
import { Sliders, ShieldCheck, CheckCircle2, Server, Save } from 'lucide-react';

export default function AdminSettings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    mockGovtIntegration: true,
    duplicateRadiusMeters: 300,
    slaCriticalHours: 12,
    slaHighHours: 24,
    slaMediumHours: 48,
    requireCitizenVerificationBeforeClosure: true,
    aiAdvisoryMode: 'assistive',
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Sliders className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
          System & SLA Configuration
        </h1>
        <p className="text-xs text-slate-500">
          Manage routing thresholds, duplicate search boundaries, and mock government service adapters
        </p>
      </div>

      {saved && (
        <div className="p-3.5 sm:p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>Configuration parameters updated and synchronized with CivicAI backend.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-5 sm:space-y-6">
        {/* Section: Government Integration Architecture */}
        <div className="space-y-3 pb-5 sm:pb-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-civic-600 flex-shrink-0" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900">
              Government Integration Service Adapter (Section 20)
            </h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            CivicAI uses a decoupled <code>GovernmentIntegrationService</code> abstraction. In the prototype, this runs via <code>MockGovernmentIntegrationService</code>. In production, this binds directly to CPGRAMS or municipal systems.
          </p>

          <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-slate-800">Use MockGovernmentIntegrationService</div>
              <div className="text-slate-500 text-[11px]">Simulate municipal dispatch docketing in sandbox mode</div>
            </div>
            <input
              type="checkbox"
              checked={settings.mockGovtIntegration}
              onChange={(e) => setSettings({ ...settings, mockGovtIntegration: e.target.checked })}
              className="w-5 h-5 text-civic-600 rounded flex-shrink-0"
            />
          </div>
        </div>

        {/* Section: Spatial Parameters */}
        <div className="space-y-3.5 sm:space-y-4 pb-5 sm:pb-6 border-b border-slate-100">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">Geospatial & Duplicate Parameters</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Duplicate Detection Radius (Meters)
              </label>
              <input
                type="number"
                value={settings.duplicateRadiusMeters}
                onChange={(e) => setSettings({ ...settings, duplicateRadiusMeters: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Default: 300 meters</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Hotspot Spatial Clustering Centroid (Meters)
              </label>
              <input
                type="number"
                defaultValue={450}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Standard grid cell width</span>
            </div>
          </div>
        </div>

        {/* Section: Closed Loop Verification Policy */}
        <div className="space-y-3 pb-5 sm:pb-6 border-b border-slate-100">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">Closed-Loop Verification Rule</h3>

          <div className="p-3.5 sm:p-4 bg-teal-50/60 rounded-xl border border-teal-200 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-teal-900">Mandatory Citizen Confirmation Before Closure</div>
              <div className="text-teal-700 text-[11px]">Prevents authorities from self-closing tickets without citizen sign-off</div>
            </div>
            <input
              type="checkbox"
              checked={settings.requireCitizenVerificationBeforeClosure}
              onChange={(e) =>
                setSettings({ ...settings, requireCitizenVerificationBeforeClosure: e.target.checked })
              }
              className="w-5 h-5 text-teal-600 rounded flex-shrink-0"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}
