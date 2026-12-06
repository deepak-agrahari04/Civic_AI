import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { formatRelativeAge } from '../../utils/dateUtils';
import { Bell, Settings } from 'lucide-react';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/complaints')
      .then((res) => setComplaints(res.data.data || []))
      .catch((err) => console.error('Failed to fetch complaints:', err))
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Citizen';
  const totalCount = complaints.length;
  const inProgressCount = complaints.filter((c) =>
    ['SUBMITTED', 'AI_ANALYZED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REOPENED'].includes(c.status)
  ).length;
  const needsCheckList = complaints.filter((c) => c.status === 'CITIZEN_VERIFICATION');
  const closedCount = complaints.filter((c) => ['CLOSED', 'RESOLVED'].includes(c.status)).length;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title={`Hello, ${firstName}`}
        subtitle={`${user?.city || 'Greater Noida'} · live data`}
        variant="civic"
        rightSlot={
          <div className="flex items-center gap-1.5">
            <Link
              to="/citizen/notifications"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link
              to="/citizen/settings"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        }
      />

      <div className="px-4 sm:px-0 space-y-4">
        {/* Primary CTA */}
        <Link
          to="/citizen/report"
          className="w-full py-3.5 px-4 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center active-press shadow-2xs"
        >
          Report a problem
        </Link>

        {/* Urgent check banner when repair needs confirmation */}
        {needsCheckList.length > 0 && (
          <Link
            to={`/citizen/complaints/${needsCheckList[0]._id}`}
            className="block p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 hover:bg-amber-100/70 transition-colors"
          >
            <span className="font-bold">Action needed:</span> {needsCheckList.length} complaint(s) repaired — tap to verify {needsCheckList[0].complaintId}.
          </Link>
        )}

        {/* 2x2 Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
            <div className="text-xl font-extrabold text-slate-900">{totalCount}</div>
            <div className="text-xs text-slate-500 mt-0.5">Total reports</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
            <div className="text-xl font-extrabold text-slate-900">{inProgressCount}</div>
            <div className="text-xs text-slate-500 mt-0.5">In progress</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
            <div className="text-xl font-extrabold text-amber-700">{needsCheckList.length}</div>
            <div className="text-xs text-slate-500 mt-0.5">Needs your check</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
            <div className="text-xl font-extrabold text-civic-700">{closedCount}</div>
            <div className="text-xs text-slate-500 mt-0.5">Closed</div>
          </div>
        </div>

        {/* Recent complaints */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent complaints</h2>
            <Link to="/citizen/complaints" className="text-xs font-semibold text-civic-700 hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
              Loading complaints...
            </div>
          ) : complaints.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              No reports submitted yet. Tap "Report a problem" to create your first report.
            </div>
          ) : (
            <div className="space-y-2">
              {complaints.slice(0, 5).map((item) => (
                <Link
                  key={item._id}
                  to={`/citizen/complaints/${item._id}`}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-civic-300 transition-colors active-press"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.complaintId} · {item.location?.landmark || formatRelativeAge(item.createdAt)}
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
