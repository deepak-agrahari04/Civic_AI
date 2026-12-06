import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { formatRelativeAge } from '../../utils/dateUtils';

function isOverdue(complaint) {
  if (['RESOLVED', 'CLOSED', 'CITIZEN_VERIFICATION'].includes(complaint.status)) return false;
  if (complaint.status === 'ESCALATION_REQUIRED') return true;
  const slaHours = complaint.departmentId?.slaHoursDefault || 48;
  const ageHours = (Date.now() - new Date(complaint.createdAt).getTime()) / (1000 * 60 * 60);
  return ageHours > slaHours;
}

export default function AuthorityDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/complaints', { params: { limit: 100 } })
      .then((res) => setComplaints(res.data.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const total = complaints.length;
  const newCount = complaints.filter((c) => ['SUBMITTED', 'AI_ANALYZED'].includes(c.status)).length;
  const assignedCount = complaints.filter((c) => ['ASSIGNED', 'ACCEPTED'].includes(c.status)).length;
  const inProgressCount = complaints.filter((c) => ['IN_PROGRESS', 'REOPENED'].includes(c.status)).length;
  const resolvedCount = complaints.filter((c) => ['RESOLVED', 'CITIZEN_VERIFICATION', 'CLOSED'].includes(c.status)).length;
  const overdueCount = complaints.filter((c) => isOverdue(c)).length;

  const highPriority = complaints
    .filter((c) => !['CLOSED', 'RESOLVED'].includes(c.status))
    .sort((a, b) => {
      const aScore = (isOverdue(a) ? 10 : 0) + (a.severity === 'CRITICAL' ? 4 : a.severity === 'HIGH' ? 3 : 1);
      const bScore = (isOverdue(b) ? 10 : 0) + (b.severity === 'CRITICAL' ? 4 : b.severity === 'HIGH' ? 3 : 1);
      return bScore - aScore;
    })
    .slice(0, 4);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Officer dashboard"
        subtitle={`${user?.department?.name || 'Roads department'} · live data`}
        variant="authority"
        rightSlot={
          <Link
            to="/authority/assignments"
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
          >
            Team workload
          </Link>
        }
      />

      <div className="px-4 sm:px-0 space-y-4">
        {/* 2x3 Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Total', value: total },
            { label: 'New', value: newCount },
            { label: 'Assigned', value: assignedCount },
            { label: 'In progress', value: inProgressCount },
            { label: 'Resolved', value: resolvedCount },
            { label: 'Overdue', value: overdueCount, highlight: overdueCount > 0 },
          ].map((m) => (
            <div key={m.label} className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
              <div className={`text-xl font-extrabold ${m.highlight ? 'text-rose-700' : 'text-slate-900'}`}>
                {m.value}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>

        {/* High priority */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">High priority</h2>
            <Link to="/authority/assignments" className="text-xs font-semibold text-authority-700 hover:underline">
              Manage assignments
            </Link>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
              Loading queue...
            </div>
          ) : highPriority.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              All high-priority cases are resolved.
            </div>
          ) : (
            <div className="space-y-2">
              {highPriority.map((item) => (
                <Link
                  key={item._id}
                  to={`/authority/complaints/${item._id}`}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-authority-200 active-press"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.complaintId} · {item.severity.toLowerCase()} severity · {formatRelativeAge(item.createdAt)}
                    </div>
                  </div>
                  <StatusBadge status={item.status} overdue={isOverdue(item)} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <Link
          to="/authority/complaints"
          className="w-full py-3.5 bg-authority-700 hover:bg-authority-800 text-white font-bold text-sm rounded-xl flex items-center justify-center active-press"
        >
          Open queue
        </Link>
      </div>
    </div>
  );
}
