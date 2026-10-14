import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LeafletMap from '../../components/LeafletMap';
import { Filter } from 'lucide-react';

export default function AuthorityMap() {
  const [complaints, setComplaints] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchComplaints();
  }, [categoryFilter]);

  const fetchComplaints = async () => {
    try {
      const params = {};
      if (categoryFilter !== 'all') params.category = categoryFilter;
      const res = await api.get('/complaints', { params });
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const markers = complaints.map((c) => ({
    id: c._id,
    lat: c.location?.latitude || (c.location?.coordinates && c.location.coordinates[1]),
    lng: c.location?.longitude || (c.location?.coordinates && c.location.coordinates[0]),
    title: c.title,
    category: c.category,
    severity: c.severity,
    status: c.status,
    link: `/authority/complaints/${c._id}`,
  }));

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Jurisdiction Operational Map</h1>
          <p className="text-xs text-slate-500">Live spatial overview of civic maintenance tasks across sectors</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 bg-white font-medium"
          >
            <option value="all">All Infrastructure Types</option>
            <option value="Pothole">Potholes & Roads</option>
            <option value="Garbage">Solid Waste</option>
            <option value="Streetlight">Street Lighting</option>
            <option value="Drainage">Drainage & Stormwater</option>
            <option value="Sewage">Sewage Overflow</option>
            <option value="Traffic Signal">Traffic Systems</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-2 sm:p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="h-[420px] sm:h-[550px] w-full rounded-xl overflow-hidden">
          <LeafletMap center={[28.6139, 77.2090]} zoom={13} markers={markers} height="100%" />
        </div>
      </div>
    </div>
  );
}
