import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { formatRelativeAge } from '../../utils/dateUtils';
import { Search } from 'lucide-react';

export default function CitizenComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = statusFilter !== 'all' ? { status: statusFilter } : {};
    api
      .get('/complaints', { params })
      .then((res) => setComplaints(res.data.data || []))
      .catch((err) => console.error('Error fetching complaints:', err))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const filtered = complaints.filter((c) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.complaintId?.toLowerCase().includes(term) ||
      c.title?.toLowerCase().includes(term) ||
      c.category?.toLowerCase().includes(term) ||
      c.location?.landmark?.toLowerCase().includes(term) ||
      c.location?.address?.toLowerCase().includes(term)
    );
  });

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'IN_PROGRESS', label: 'In progress' },
    { key: 'ASSIGNED', label: 'Assigned' },
    { key: 'CITIZEN_VERIFICATION', label: 'Needs check' },
    { key: 'RESOLVED', label: 'Resolved' },
    { key: 'CLOSED', label: 'Closed' },
    { key: 'REOPENED', label: 'Reopened' },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="My complaints"
        subtitle={`${complaints.length} reports`}
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {/* Search Input */}
        <search>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter or complaint ID"
              aria-label="Filter or complaint ID"
              enterKeyHint="search"
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-civic-700"
            />
          </div>
        </search>

        {/* Horizontal Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                statusFilter === f.key
                  ? 'bg-civic-700 text-white border-civic-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Complaint Stack */}
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            Loading complaints...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            No matching complaints found.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => (
              <Link
                key={item._id}
                to={`/citizen/complaints/${item._id}`}
                className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-civic-300 transition-colors active-press"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.complaintId} · {item.location?.landmark || formatRelativeAge(item.createdAt)}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
