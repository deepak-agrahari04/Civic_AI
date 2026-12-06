import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { ChevronRight } from 'lucide-react';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then((res) => setAnalytics(res.data))
      .catch((err) => console.error('Failed to load admin analytics:', err))
      .finally(() => setLoading(false));
  }, []);

  const kpis = analytics?.kpis || {};
  const statusMap = {};
  (analytics?.statusDistribution || []).forEach((s) => {
    statusMap[s.name] = s.count;
  });

  const submittedCount =
    (statusMap.SUBMITTED || 0) +
    (statusMap.AI_ANALYZED || 0) +
    (statusMap.ASSIGNED || 0) +
    (statusMap.ACCEPTED || 0);
  const inProgressCount =
    (statusMap.IN_PROGRESS || 0) +
    (statusMap.REOPENED || 0) +
    (statusMap.ESCALATION_REQUIRED || 0);
  const resolvedCount = (statusMap.RESOLVED || 0) + (statusMap.CITIZEN_VERIFICATION || 0);
  const closedCount = statusMap.CLOSED || 0;

  const statusRows = [
    { label: 'Submitted', count: submittedCount, color: 'bg-sky-600' },
    { label: 'In progress', count: inProgressCount, color: 'bg-amber-600' },
    { label: 'Resolved', count: resolvedCount, color: 'bg-emerald-600' },
    { label: 'Closed', count: closedCount, color: 'bg-admin-700' },
  ];
  const maxStatusCount = Math.max(...statusRows.map((r) => r.count), 1);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Admin overview"
        subtitle="All departments · live data"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading platform overview...
          </div>
        ) : (
          <>
            {/* 2x2 Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Users', value: kpis.totalUsers ?? 0, to: '/admin/users' },
                { label: 'Officers', value: kpis.totalOfficers ?? 0, to: '/admin/officers' },
                { label: 'Authorities', value: kpis.totalAuthorities ?? 0, to: '/admin/authorities' },
                { label: 'Complaints', value: kpis.totalComplaints ?? 0, to: '/admin/complaints' },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs hover:border-slate-300 transition-colors"
                >
                  <div className="text-xl font-extrabold text-slate-900">{item.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
                </Link>
              ))}
            </div>

            {/* By Status */}
            <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">By status</h2>
              <div className="space-y-2.5">
                {statusRows.map((row) => {
                  const pct = Math.round((row.count / maxStatusCount) * 100);
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{row.label}</span>
                        <span className="font-bold text-slate-900">{row.count}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${row.color} transition-all duration-300`}
                          style={{ width: `${row.count > 0 ? Math.max(pct, 6) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Needs Attention */}
            <section className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Needs attention</h2>
              <div className="space-y-2">
                <Link
                  to="/admin/complaints?status=ESCALATION_REQUIRED"
                  className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-3.5 hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">Escalations</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Past SLA · {kpis.escalatedComplaints ?? 0} open
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      {kpis.escalatedComplaints ?? 0}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </Link>

                <Link
                  to="/admin/complaints"
                  className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-3.5 hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">Possible duplicates</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Awaiting review · {kpis.possibleDuplicatesCount ?? 0} flagged
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      {kpis.possibleDuplicatesCount ?? 0}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
