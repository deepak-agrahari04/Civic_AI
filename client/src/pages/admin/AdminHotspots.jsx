import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import LeafletMap from '../../components/LeafletMap';

export default function AdminHotspots() {
  const [analytics, setAnalytics] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics'), api.get('/analytics/hotspots')])
      .then(([anaRes, hotRes]) => {
        setAnalytics(anaRes.data || {});
        setHotspots(hotRes.data?.data?.clusters || []);
      })
      .catch((err) => console.error('Failed to load analytics/hotspots:', err))
      .finally(() => setLoading(false));
  }, []);

  const monthlyTrends = analytics?.monthlyTrends || [];
  const maxMonthly = Math.max(...monthlyTrends.map((m) => m.reported || 0), 1);

  const avgByDept = analytics?.avgResolutionByDepartment || [];
  const maxDays = Math.max(...avgByDept.map((d) => Number(d.days) || 0), 1);

  const mapMarkers = hotspots
    .filter((h) => h.center?.lat && h.center?.lng)
    .map((h) => ({
      id: h.id,
      lat: h.center.lat,
      lng: h.center.lng,
      title: `${h.locationSummary} (${h.count} cases)`,
      category: h.topCategory,
      severity: h.intensity === 'CRITICAL' || h.intensity === 'HIGH' ? h.intensity : 'MEDIUM',
      status: `${h.openCount || 0} open · ${h.resolvedCount || 0} resolved`,
    }));

  const mapCenter =
    mapMarkers.length > 0 ? [mapMarkers[0].lat, mapMarkers[0].lng] : [28.4744, 77.504];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Analytics"
        subtitle="Last 6 months · live data"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading platform analytics...
          </div>
        ) : (
          <>
            {/* Monthly Reports */}
            <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Monthly reports</h2>
              {monthlyTrends.length === 0 ? (
                <p className="text-xs text-slate-500">No monthly report data recorded yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {monthlyTrends.map((row) => {
                    const pct = Math.round(((row.reported || 0) / maxMonthly) * 100);
                    return (
                      <div key={row.month} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{row.month}</span>
                          <span className="font-bold text-slate-900">
                            {row.reported} reported · {row.resolved} resolved
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-admin-700 transition-all duration-300"
                            style={{ width: `${row.reported > 0 ? Math.max(pct, 6) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Hotspots Map */}
            <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Hotspots</h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  {hotspots.length} clusters
                </span>
              </div>
              <div className="h-56 sm:h-72 w-full rounded-xl overflow-hidden border border-slate-100">
                <LeafletMap center={mapCenter} zoom={12} markers={mapMarkers} height="100%" />
              </div>
              {hotspots.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {hotspots.slice(0, 3).map((cluster) => (
                    <div
                      key={cluster.id}
                      className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-none"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800 truncate block">
                          {cluster.locationSummary}
                        </span>
                        <span className="text-[11px] text-slate-500">{cluster.topCategory}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                        {cluster.count} cases
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Avg. Resolution (Days) */}
            <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Avg. resolution (days)</h2>
              {avgByDept.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Overall average:{' '}
                  <strong className="text-slate-900">
                    {analytics?.kpis?.avgResolutionDays == null ? 'No data yet' : analytics.kpis.avgResolutionDays + ' days'}
                  </strong>
                </p>
              ) : (
                <div className="space-y-2.5">
                  {avgByDept.map((dept) => {
                    const days = Number(dept.days) || 0;
                    const pct = Math.round((days / maxDays) * 100);
                    return (
                      <div key={dept.code || dept.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 truncate">{dept.name}</span>
                          <span className="font-bold text-slate-900 ml-2 whitespace-nowrap">
                            {dept.days == null ? 'No data yet' : days + ' d'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-civic-700 transition-all duration-300"
                            style={{ width: `${days > 0 ? Math.max(pct, 8) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-600">
              Hotspots show patterns in data, not causation.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
