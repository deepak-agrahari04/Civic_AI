import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';

export default function AuthorityAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {};
  const catDist = data?.categoryDistribution || [];
  const weeklyResolved = data?.weeklyResolved || [];
  const maxCat = Math.max(1, ...catDist.map((c) => c.count || 0));
  const maxWeek = Math.max(1, ...weeklyResolved.map((w) => w.count || 0));

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Analytics"
        subtitle="Complaint and resolution statistics"
        variant="authority"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-2xl">
        {/* Top 2 KPI Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900">
              {kpis.avgResolutionDays == null ? 'No data yet' : kpis.avgResolutionDays + ' d'}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Avg. resolution</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900">
              {kpis.slaCompliancePct == null ? 'No data yet' : kpis.slaCompliancePct + '%'}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Within SLA</div>
          </div>
        </div>

        {/* By category */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">By category</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
            {loading ? (
              <div className="text-xs text-slate-400">Loading metrics...</div>
            ) : catDist.length === 0 ? (
              <div className="text-xs text-slate-500">No complaint data yet.</div>
            ) : (
              catDist.slice(0, 6).map((c) => (
                <div key={c.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-4 font-medium text-slate-700 truncate">{c.name}</div>
                  <div className="col-span-6 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-authority-700 h-full rounded-full"
                      style={{ width: `${Math.max(8, Math.round((c.count / maxCat) * 100))}%` }}
                    />
                  </div>
                  <div className="col-span-2 text-right font-bold text-slate-900">{c.count}</div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Weekly resolved */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Weekly resolved</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
            {weeklyResolved.map((w) => (
              <div key={w.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                <div className="col-span-4 font-medium text-slate-700">{w.label}</div>
                <div className="col-span-6 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-authority-700 h-full rounded-full"
                    style={{ width: `${w.count === 0 ? 4 : Math.max(8, Math.round((w.count / maxWeek) * 100))}%` }}
                  />
                </div>
                <div className="col-span-2 text-right font-bold text-slate-900">{w.count}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
