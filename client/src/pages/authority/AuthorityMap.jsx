import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import LeafletMap from '../../components/LeafletMap';
import StatusBadge from '../../components/StatusBadge';
import { formatRelativeAge } from '../../utils/dateUtils';

export default function AuthorityMap() {
  const [complaints, setComplaints] = useState([]);
  const [center, setCenter] = useState([28.6139, 77.209]);

  useEffect(() => {
    api
      .get('/complaints', { params: { limit: 100 } })
      .then((res) => {
        const list = res.data.data || [];
        setComplaints(list);
        const first = list.find((c) => c.location?.latitude && c.location?.longitude);
        if (first) setCenter([first.location.latitude, first.location.longitude]);
      })
      .catch((err) => console.error(err));
  }, []);

  const markers = complaints.map((c) => ({
    id: c._id,
    lat: c.location?.latitude || c.location?.coordinates?.[1],
    lng: c.location?.longitude || c.location?.coordinates?.[0],
    title: c.title,
    category: c.category,
    severity: c.severity,
    status: c.status,
    link: `/authority/complaints/${c._id}`,
  }));

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Jurisdiction map"
        subtitle="Markers and hotspots"
        variant="authority"
      />

      <div className="px-4 sm:px-0 space-y-4">
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="h-64 sm:h-80 w-full rounded-xl overflow-hidden">
            <LeafletMap center={center} zoom={13} markers={markers} height="100%" />
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">In view</h2>
          <div className="space-y-2">
            {complaints.slice(0, 4).map((c) => (
              <Link
                key={c._id}
                to={`/authority/complaints/${c._id}`}
                className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-authority-200"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900 truncate">{c.title}</div>
                  <div className="text-xs text-slate-500">
                    {c.complaintId} · {c.severity.toLowerCase()} severity · {formatRelativeAge(c.createdAt)}
                  </div>
                </div>
                <StatusBadge status={c.status} overdue={c.status === 'ESCALATION_REQUIRED'} />
              </Link>
            ))}
          </div>
        </section>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-500">
          A hotspot is a pattern in reports, not proof of cause.
        </div>
      </div>
    </div>
  );
}
