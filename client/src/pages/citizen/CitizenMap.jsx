import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import LeafletMap from '../../components/LeafletMap';
import StatusBadge from '../../components/StatusBadge';
import { haversineMeters, formatDistanceLabel, formatRelativeAge } from '../../utils/dateUtils';
import { MapPin } from 'lucide-react';

export default function CitizenMap() {
  const [complaints, setComplaints] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [center, setCenter] = useState([28.6139, 77.209]);

  useEffect(() => {
    const params = categoryFilter !== 'all' ? { category: categoryFilter } : {};
    api
      .get('/complaints', { params })
      .then((res) => {
        const list = res.data.data || [];
        setComplaints(list);
        const firstWithCoords = list.find((c) => c.location?.latitude && c.location?.longitude);
        if (firstWithCoords) {
          setCenter([firstWithCoords.location.latitude, firstWithCoords.location.longitude]);
        }
      })
      .catch((err) => console.error(err));
  }, [categoryFilter]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setCenter([pos.coords.latitude, pos.coords.longitude]);
    });
  };

  const markers = complaints.map((c) => ({
    id: c._id,
    lat: c.location?.latitude || c.location?.coordinates?.[1],
    lng: c.location?.longitude || c.location?.coordinates?.[0],
    title: c.title,
    category: c.category,
    severity: c.severity,
    status: c.status,
    link: `/citizen/complaints/${c._id}`,
  }));

  const closest = useMemo(() => {
    return complaints
      .map((c) => {
        const lat = c.location?.latitude || c.location?.coordinates?.[1];
        const lng = c.location?.longitude || c.location?.coordinates?.[0];
        const dist = haversineMeters(center[0], center[1], lat, lng);
        return { ...c, distanceMeters: dist };
      })
      .sort((a, b) => (a.distanceMeters ?? 999999) - (b.distanceMeters ?? 999999))
      .slice(0, 4);
  }, [complaints, center]);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="Nearby issues"
        subtitle="Within 2 km"
        variant="civic"
        rightSlot={
          <button
            type="button"
            onClick={handleUseLocation}
            className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Locate</span>
          </button>
        }
      />

      <div className="px-4 sm:px-0 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="citizen-map-cat" className="text-xs font-bold text-slate-600">
            Category filter
          </label>
          <select
            id="citizen-map-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-semibold"
          >
            <option value="all">All categories</option>
            <option value="Pothole">Pothole</option>
            <option value="Garbage">Garbage</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water Leakage">Water leakage</option>
            <option value="Drainage">Drainage</option>
            <option value="Sewage">Sewage</option>
          </select>
        </div>

        {/* Map Card */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="h-64 sm:h-80 w-full rounded-xl overflow-hidden">
            <LeafletMap center={center} zoom={13} markers={markers} height="100%" />
          </div>
        </div>

        {/* Closest Issues */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Closest</h2>
          <div className="space-y-2">
            {closest.map((item) => (
              <Link
                key={item._id}
                to={`/citizen/complaints/${item._id}`}
                className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-civic-300"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                  <div className="text-xs text-slate-500">
                    {item.complaintId} · {formatDistanceLabel(item.distanceMeters) || formatRelativeAge(item.createdAt)}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </div>
        </section>

        <Link
          to={`/citizen/report?lat=${center[0]}&lng=${center[1]}`}
          className="w-full py-3.5 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl flex items-center justify-center active-press"
        >
          Report here
        </Link>
      </div>
    </div>
  );
}
