import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import ModalDialog from '../../components/ModalDialog';
import { formatRelativeAge } from '../../utils/dateUtils';
import { Search } from 'lucide-react';

const SEVERITY_RANK = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };

function isOverdue(complaint) {
  if (['RESOLVED', 'CLOSED', 'CITIZEN_VERIFICATION'].includes(complaint.status)) return false;
  if (complaint.status === 'ESCALATION_REQUIRED') return true;
  const slaHours = complaint.departmentId?.slaHoursDefault || 48;
  const ageHours = (Date.now() - new Date(complaint.createdAt).getTime()) / (1000 * 60 * 60);
  return ageHours > slaHours;
}

export default function AuthorityComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const fetchComplaints = () => {
    setLoading(true);
    const params = { limit: 100 };
    if (statusFilter !== 'all') params.status = statusFilter;
    if (severityFilter !== 'all') params.severity = severityFilter;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;

    api
      .get('/complaints', { params })
      .then((res) => setComplaints(res.data.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, severityFilter, fromDate, toDate]);

  const sorted = [...complaints]
    .filter((c) => {
      if (!searchTerm.trim()) return true;
      const t = searchTerm.toLowerCase();
      return (
        c.complaintId?.toLowerCase().includes(t) ||
        c.title?.toLowerCase().includes(t) ||
        c.category?.toLowerCase().includes(t) ||
        c.location?.landmark?.toLowerCase().includes(t) ||
        c.location?.address?.toLowerCase().includes(t)
      );
    })
    .sort((a, b) => {
      const ovDiff = (isOverdue(b) ? 1 : 0) - (isOverdue(a) ? 1 : 0);
      if (ovDiff !== 0) return ovDiff;
      return (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
    });

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Complaint queue"
        subtitle="Sorted by priority"
        variant="authority"
      />

      <div className="px-4 sm:px-0 space-y-3">
        <search>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ID, area or category"
              aria-label="ID, area or category"
              enterKeyHint="search"
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-authority-700"
            />
          </div>
        </search>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            Loading queue...
          </div>
        ) : sorted.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            No complaints match the selected filters.
          </div>
        ) : (
          <div className="space-y-2">
            {sorted.map((item) => (
              <Link
                key={item._id}
                to={`/authority/complaints/${item._id}`}
                className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-authority-200 active-press"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.complaintId} · {item.location?.landmark || formatRelativeAge(item.createdAt)}
                  </div>
                </div>
                <StatusBadge status={item.status} overdue={isOverdue(item)} />
              </Link>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="w-full py-3 bg-white hover:bg-slate-50 text-authority-700 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
        >
          Filter by status, severity, date
        </button>
      </div>

      <ModalDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter complaint queue"
        subtitle="Filter by status, severity or submission date"
      >
        <div className="space-y-3.5">
          <div>
            <label htmlFor="auth-filter-status" className="block text-xs font-bold text-slate-700 mb-1">
              Status
            </label>
            <select
              id="auth-filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
            >
              <option value="all">All statuses</option>
              <option value="SUBMITTED">New (Submitted)</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="CITIZEN_VERIFICATION">Citizen verification</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
              <option value="ESCALATION_REQUIRED">Escalated</option>
            </select>
          </div>

          <div>
            <label htmlFor="auth-filter-sev" className="block text-xs font-bold text-slate-700 mb-1">
              Severity
            </label>
            <select
              id="auth-filter-sev"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
            >
              <option value="all">All severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="auth-from-date" className="block text-xs font-bold text-slate-700 mb-1">
                From date
              </label>
              <input
                id="auth-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label htmlFor="auth-to-date" className="block text-xs font-bold text-slate-700 mb-1">
                To date
              </label>
              <input
                id="auth-to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSeverityFilter('all');
                setFromDate('');
                setToDate('');
                setFilterOpen(false);
              }}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="px-5 py-2 text-xs font-bold text-white bg-authority-700 rounded-xl"
            >
              Apply filters
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
