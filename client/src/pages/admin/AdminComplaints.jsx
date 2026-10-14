import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import { Search, Filter, Eye, ShieldAlert, ArrowRight, User, MapPin } from 'lucide-react';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await api.get('/complaints', { params });
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = complaints.filter((c) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.complaintId.toLowerCase().includes(term) ||
      c.title.toLowerCase().includes(term) ||
      c.category.toLowerCase().includes(term) ||
      (c.location?.address && c.location.address.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">City-Wide Complaints Registry</h1>
        <p className="text-xs text-slate-500">Universal audit log of all civic issues across all municipal zones and statuses</p>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, keyword, location..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white font-medium"
          >
            <option value="all">All Lifecycle States</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CITIZEN_VERIFICATION">Needs Verification</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
            <option value="REOPENED">Reopened</option>
            <option value="ESCALATION_REQUIRED">Escalation Required</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading complaints...</div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-6">ID & Date</th>
                    <th className="py-3.5 px-6">Issue & Category</th>
                    <th className="py-3.5 px-6">Citizen</th>
                    <th className="py-3.5 px-6">Assigned Unit</th>
                    <th className="py-3.5 px-6">Severity</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{item.complaintId}</div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-6 max-w-xs">
                        <div className="font-bold text-slate-800 line-clamp-1">{item.title}</div>
                        <div className="text-[11px] text-slate-500">{item.category}</div>
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap text-slate-700">
                        {item.citizenId?.name || 'Citizen'}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap text-slate-700">
                        {item.officerId?.name || 'Pending Dispatch'}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <SeverityBadge severity={item.severity} />
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <Link
                          to={`/authority/complaints/${item._id}`}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-xs transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden divide-y divide-slate-100">
              {filtered.map((item) => (
                <Link
                  key={item._id}
                  to={`/authority/complaints/${item._id}`}
                  className="block p-4 hover:bg-slate-50 active-press transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">{item.complaintId}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1">{item.title}</h4>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{item.citizenId?.name || 'Citizen'}</span>
                        <span className="text-slate-300">•</span>
                        <span className="truncate">{item.officerId?.name || 'Unassigned'}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        <StatusBadge status={item.status} />
                        <SeverityBadge severity={item.severity} />
                      </div>
                    </div>
                    <div className="flex-shrink-0 self-center">
                      <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
