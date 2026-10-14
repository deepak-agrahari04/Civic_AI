import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LeafletMap from '../../components/LeafletMap';
import { Flame, AlertTriangle, Filter, MapPin, Info, Calendar } from 'lucide-react';

export default function AdminHotspots() {
  const [hotspotData, setHotspotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [severity, setSeverity] = useState('all');

  useEffect(() => {
    fetchHotspots();
  }, [category, severity]);

  const fetchHotspots = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/hotspots', {
        params: { category, severity },
      });
      setHotspotData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const clusters = hotspotData?.clusters || [];

  const markers = clusters.map((c) => ({
    id: c.id,
    lat: c.center.lat,
    lng: c.center.lng,
    title: `Hotspot: ${c.locationSummary} (${c.count} complaints)`,
    category: c.topCategory,
    severity: c.intensity === 'critical' ? 'CRITICAL' : 'HIGH',
    status: `${c.openCount} Open, ${c.resolvedCount} Resolved`,
  }));

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
            Civic Hotspot Intelligence
          </h1>
          <p className="text-xs text-slate-500">
            Spatial and temporal clustering of recurring infrastructure problems across the metropolitan area
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white font-medium"
          >
            <option value="all">All Infrastructure</option>
            <option value="Pothole">Potholes</option>
            <option value="Garbage">Garbage</option>
            <option value="Streetlight">Streetlights</option>
            <option value="Drainage">Drainage</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Sewage">Sewage</option>
          </select>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white font-semibold"
          >
            <option value="all">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
          </select>
        </div>
      </div>

      {/* Methodological Context Alert Banner */}
      <div className="p-3.5 sm:p-4 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block">Methodological Note on Hotspot Interpretation:</span>
          A hotspot is a spatial/temporal pattern in complaint density, not definitive proof of underlying causation. Areas with higher civic awareness or heavier pedestrian traffic naturally log higher incident volumes. Data is intended to assist preventive municipal planning.
        </div>
      </div>

      {/* Map & Cluster Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-8 bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="px-2 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Cluster Centroid Map (450m Radius)</span>
            <span className="text-amber-700">{clusters.length} Active Hotspot Clusters</span>
          </div>
          <div className="h-[360px] sm:h-[500px] w-full rounded-xl overflow-hidden">
            <LeafletMap center={[28.6139, 77.2090]} zoom={13} markers={markers} height="100%" />
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-sm font-bold text-slate-900">High Density Hotspot Clusters</h3>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Computing clusters...</div>
          ) : clusters.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No clusters detected for current filters.</div>
          ) : (
            <div className="space-y-2.5 sm:space-y-3 max-h-[380px] sm:max-h-[460px] overflow-y-auto pr-1">
              {clusters.map((c) => (
                <div
                  key={c.id}
                  className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{c.locationSummary}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        c.intensity === 'critical'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : c.intensity === 'high'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {c.intensity} density
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-600">
                    <span>
                      Total Reports: <strong>{c.count}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Top Issue: <strong>{c.topCategory}</strong>
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 text-[11px]">
                    <span className="text-amber-700 font-medium">Open: {c.openCount}</span>
                    <span className="text-emerald-700 font-medium">Resolved: {c.resolvedCount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
