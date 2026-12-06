import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import StatusBadge from '../../components/StatusBadge';
import Timeline from '../../components/Timeline';
import { ArrowRight, Search, AlertCircle } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    const cleaned = trackCode.trim().toUpperCase();
    if (!cleaned) return;
    setTrackLoading(true);
    setTrackError('');
    setTrackResult(null);
    try {
      const res = await api.get(`/complaints/track/${encodeURIComponent(cleaned)}`);
      setTrackResult(res.data.data);
    } catch (err) {
      setTrackError(err.response?.data?.message || 'Complaint ID not found.');
    } finally {
      setTrackLoading(false);
    }
  };

  const categories = [
    {
      title: 'Roads',
      desc: 'Potholes, damage, footpaths',
    },
    {
      title: 'Sanitation',
      desc: 'Garbage, sewage, public toilets',
    },
    {
      title: 'Utilities',
      desc: 'Streetlights, water, drainage',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Report. Track. Resolve."
        subtitle="Civic problems, reported in minutes"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-5">
        {/* Primary CTA Stack */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-2.5 shadow-2xs">
          <Link
            to={user ? '/citizen/report' : '/login'}
            className="w-full py-3.5 px-4 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 active-press"
          >
            <span>Report a problem</span>
          </Link>

          <button
            type="button"
            onClick={() => setTrackOpen(true)}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 active-press"
          >
            <span>Track a complaint</span>
          </button>
        </div>

        {/* What you can report */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">What you can report</h2>
            <Link to="/how-it-works" className="text-xs font-semibold text-civic-700 hover:underline flex items-center gap-1">
              <span>How it works</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {categories.map((cat) => (
              <div
                key={cat.title}
                className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-1 shadow-2xs"
              >
                <h3 className="font-bold text-sm text-slate-900">{cat.title}</h3>
                <p className="text-xs text-slate-500">{cat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Prototype disclaimer notice */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-500">
          College prototype. Not connected to any government system.
        </div>
      </div>

      {/* Public Complaint Tracker Modal */}
      <ModalDialog
        open={trackOpen}
        onClose={() => setTrackOpen(false)}
        title="Track a complaint"
        subtitle="Enter a CivicAI complaint ID (for example CIV-2026-001201)"
      >
        <search>
          <form onSubmit={handleTrackSearch} className="space-y-3">
            <div className="civic-field">
              <label htmlFor="track-complaint-id" className="block text-xs font-bold text-slate-700 mb-1">
                Complaint ID
              </label>
              <div className="flex gap-2">
                <input
                  id="track-complaint-id"
                  name="complaintId"
                  type="text"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="CIV-2026-001201"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  enterKeyHint="search"
                  autoFocus
                  className="flex-1 px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white uppercase"
                />
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="px-4 py-2.5 bg-civic-700 hover:bg-civic-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{trackLoading ? 'Checking' : 'Check'}</span>
                </button>
              </div>
            </div>
          </form>
        </search>

        {trackError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {trackResult && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-civic-700">{trackResult.complaintId}</div>
                <div className="text-sm font-bold text-slate-900">{trackResult.title}</div>
                <div className="text-xs text-slate-500">
                  {trackResult.department} · {trackResult.landmark || trackResult.city}
                </div>
              </div>
              <StatusBadge status={trackResult.status} />
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <Timeline currentStatus={trackResult.status} />
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
