import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';

export default function AdminAIMonitor() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/ai-monitor')
      .then((res) => setStats(res.data?.stats || {}))
      .catch((err) => console.error('Failed to load AI monitor stats:', err))
      .finally(() => setLoading(false));
  }, []);

  const rawConfidence = stats?.avgConfidence ?? 0;
  const confidencePct =
    rawConfidence > 1 ? Math.round(rawConfidence) : Math.round(rawConfidence * 100);

  const callsByModule = stats?.callsByModule || [
    { name: 'Vision', count: 0 },
    { name: 'Classifier', count: 0 },
    { name: 'Duplicate', count: 0 },
    { name: 'Draft', count: 0 },
  ];
  const maxCalls = Math.max(...callsByModule.map((m) => m.count || 0), 1);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="AI monitor"
        subtitle="Today · live telemetry"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading AI metrics...
          </div>
        ) : (
          <>
            {/* 2x2 AI KPI Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                <div className="text-xl font-extrabold text-slate-900">
                  {stats?.totalAnalyses ?? stats?.totalAIRequests ?? 0}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Analyses</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                <div className="text-xl font-extrabold text-slate-900">{confidencePct}%</div>
                <div className="text-xs text-slate-500 mt-0.5">Avg. confidence</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                <div className="text-xl font-extrabold text-slate-900">
                  {stats?.suggestionsEditedPct ?? 0}%
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Suggestions edited</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                <div
                  className={`text-xl font-extrabold ${
                    (stats?.failedCalls ?? 0) > 0 ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {stats?.failedCalls ?? 0}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Failed calls</div>
              </div>
            </div>

            {/* Calls by Module */}
            <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Calls by module</h2>
              <div className="space-y-2.5">
                {callsByModule.map((mod) => {
                  const pct = Math.round(((mod.count || 0) / maxCalls) * 100);
                  return (
                    <div key={mod.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{mod.name}</span>
                        <span className="font-bold text-slate-900">{mod.count || 0}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-admin-700 transition-all duration-300"
                          style={{ width: `${mod.count > 0 ? Math.max(pct, 6) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Fallback Note */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-600">
              If AI is unavailable, citizens can still file manually.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
