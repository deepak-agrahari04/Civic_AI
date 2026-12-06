import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import ModalDialog from '../../components/ModalDialog';
import { formatRelativeAge } from '../../utils/dateUtils';
import { Search, SlidersHorizontal, AlertTriangle } from 'lucide-react';

function isOverdue(complaint) {
  if (['RESOLVED', 'CLOSED', 'CITIZEN_VERIFICATION'].includes(complaint.status)) return false;
  if (complaint.status === 'ESCALATION_REQUIRED') return true;
  const slaHours = complaint.departmentId?.slaHoursDefault || 48;
  const ageHours = (Date.now() - new Date(complaint.createdAt).getTime()) / (1000 * 60 * 60);
  return ageHours > slaHours;
}

export default function AdminComplaints() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const fetchComplaints = () => {
    setLoading(true);
    const params = { limit: 100 };
    if (statusFilter !== 'all') params.status = statusFilter;
    if (severityFilter !== 'all') params.severity = severityFilter;
    if (categoryFilter !== 'all') params.category = categoryFilter;

    api
      .get('/complaints', { params })
      .then((res) => {
        const list = res.data.data || [];
        setComplaints(list);
        setTotal(res.data.total ?? list.length);
      })
      .catch((err) => console.error('Failed to load complaints:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, severityFilter, categoryFilter]);

  const filtered = complaints.filter((c) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      c.complaintId?.toLowerCase().includes(q) ||
      c.title?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q) ||
      c.location?.landmark?.toLowerCase().includes(q) ||
      c.location?.address?.toLowerCase().includes(q) ||
      c.assignedOfficer?.name?.toLowerCase().includes(q) ||
      c.departmentId?.name?.toLowerCase().includes(q)
    );
  });

  const showingEscalations = statusFilter === 'ESCALATION_REQUIRED';

  const toggleEscalations = () => {
    const next = showingEscalations ? 'all' : 'ESCALATION_REQUIRED';
    setStatusFilter(next);
    if (next === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const categories = [...new Set(complaints.map((c) => c.category).filter(Boolean))];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="All complaints"
        subtitle={`${total} total`}
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="admin-complaint-search" className="visually-hidden">
            Search complaints by ID, area, or officer
          </label>
          <input
            id="admin-complaint-search"
            name="search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ID, area or officer"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-admin-700"
          />
        </div>

        {/* Complaint List */}
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading complaints...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No matching complaints found.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => {
              const overdue = isOverdue(item);
              const metaParts = [
                item.complaintId,
                item.departmentId?.name || item.category,
                item.assignedOfficer?.name || 'Unassigned',
              ].filter(Boolean);

              return (
                <Link
                  key={item._id}
                  to={`/admin/complaints/${item._id}`}
                  className="block bg-white rounded-xl border border-slate-200 p-3.5 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {metaParts.join(' · ')}
                      </div>
                    </div>
                    <StatusBadge status={item.status} overdue={overdue} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                    <span className="truncate">
                      {item.location?.landmark || item.location?.address || 'Greater Noida'}
                    </span>
                    <span className="whitespace-nowrap ml-2">{formatRelativeAge(item.createdAt)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="py-2.5 px-3 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
          </button>

          <button
            type="button"
            onClick={toggleEscalations}
            className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              showingEscalations
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{showingEscalations ? 'Show all cases' : 'View escalations'}</span>
          </button>
        </div>
      </div>

      <ModalDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter complaints"
        subtitle="Narrow by status, severity, or category"
      >
        <div className="space-y-3">
          <div>
            <label htmlFor="adm-flt-status" className="block text-xs font-semibold text-slate-700 mb-1">
              Status
            </label>
            <select
              id="adm-flt-status"
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">All statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="AI_ANALYZED">AI Analyzed</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CITIZEN_VERIFICATION">Citizen Verification</option>
              <option value="CLOSED">Closed</option>
              <option value="ESCALATION_REQUIRED">Escalated</option>
            </select>
          </div>

          <div>
            <label htmlFor="adm-flt-sev" className="block text-xs font-semibold text-slate-700 mb-1">
              Severity
            </label>
            <select
              id="adm-flt-sev"
              name="severityFilter"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">All severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div>
            <label htmlFor="adm-flt-cat" className="block text-xs font-semibold text-slate-700 mb-1">
              Category
            </label>
            <select
              id="adm-flt-cat"
              name="categoryFilter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSeverityFilter('all');
                setCategoryFilter('all');
                setFilterOpen(false);
              }}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="flex-1 py-2.5 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-xs font-bold"
            >
              Apply
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
