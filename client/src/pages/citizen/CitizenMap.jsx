import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LeafletMap from '../../components/LeafletMap';
import { MapPin, Filter, Layers } from 'lucide-react';

export default function CitizenMap() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchComplaints();
  }, [categoryFilter]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (categoryFilter !== 'all') params.category = categoryFilter;
      const res = await api.get('/complaints', { params });
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
    link: `/citizen/complaints/${c._id}`,
  }));

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Neighborhood Civic Map</h1>
          <p className="text-xs text-slate-500">Live view of reported public infrastructure problems across the city</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 bg-white font-medium"
          >
            <option value="all">All Categories</option>
            <option value="Pothole">Potholes</option>
            <option value="Garbage">Garbage & Waste</option>
            <option value="Streetlight">Streetlights</option>
            <option value="Water Leakage">Water Leakages</option>
            <option value="Traffic Signal">Traffic Signals</option>
            <option value="Sewage">Sewage</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-2 sm:p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="h-[420px] sm:h-[550px] w-full rounded-xl overflow-hidden">
          <LeafletMap
            center={[28.6139, 77.2090]}
            zoom={13}
            markers={markers}
            height="100%"
          />
        </div>
      </div>
    </div>
  );
}
