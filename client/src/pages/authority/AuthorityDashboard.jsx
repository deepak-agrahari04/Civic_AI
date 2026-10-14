import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import { Shield, Inbox, UserCheck, Clock, AlertTriangle, ArrowRight, Eye, CheckCircle2, Flame, MapPin } from 'lucide-react';

export default function AuthorityDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const total = complaints.length;
  const newUnassigned = complaints.filter((c) => c.status === 'SUBMITTED').length;
  const inProgress = complaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const criticalUrgent = complaints.filter((c) => c.severity === 'CRITICAL' || c.status === 'ESCALATION_REQUIRED').length;
  const completed = complaints.filter((c) => ['RESOLVED', 'CITIZEN_VERIFICATION', 'CLOSED'].includes(c.status)).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/80 text-sky-400 text-xs font-bold border border-sky-800/60">
            <Shield className="w-3.5 h-3.5" />
            Field Operations Desk
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Authority Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Welcome, <strong>{user?.name}</strong> ({user?.designation || 'Inspection Engineer'}). Triage incoming reports, assign field crews, and upload resolution proof.
          </p>
        </div>

        <Link
          to="/authority/complaints"
          className="px-5 py-3 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <Inbox className="w-4 h-4" />
          <span>Open Triage Queue ({newUnassigned} New)</span>
        </Link>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Reports</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-1">{newUnassigned}</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">In Progress</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">{inProgress}</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-600" />
            Critical
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1">{criticalUrgent}</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Resolved</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{completed}</div>
        </div>
      </div>

      {/* Priority Action Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Priority Triage Queue</h3>
            <p className="text-xs text-slate-500">Unassigned or escalated complaints needing immediate review</p>
          </div>
          <Link
            to="/authority/complaints"
            className="text-xs font-bold text-civic-600 hover:text-civic-800 flex items-center gap-1"
          >
            Full Queue <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading complaints...</div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-6">Complaint ID</th>
                    <th className="py-3 px-6">Category & Title</th>
                    <th className="py-3 px-6">Location</th>
                    <th className="py-3 px-6">Severity</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Workbench</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.slice(0, 6).map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6 whitespace-nowrap font-bold text-slate-900">
                        {item.complaintId}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-slate-800 line-clamp-1">{item.title}</div>
                        <div className="text-[11px] text-slate-400">{item.category}</div>
                      </td>
                      <td className="py-3.5 px-6 text-slate-600 line-clamp-1">
                        {item.location?.landmark || item.location?.address}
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
                          className="px-3.5 py-1.5 bg-civic-600 hover:bg-civic-700 text-white rounded-lg font-bold text-xs transition-colors inline-flex items-center gap-1 shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Triage</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden divide-y divide-slate-100">
              {complaints.slice(0, 6).map((item) => (
                <Link
                  key={item._id}
                  to={`/authority/complaints/${item._id}`}
                  className="block p-4 hover:bg-slate-50 active-press transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">{item.complaintId}</span>
                        <SeverityBadge severity={item.severity} />
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1">{item.title}</h4>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{item.location?.landmark || item.location?.address}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <StatusBadge status={item.status} />
                        <span className="text-[11px] text-slate-400">• {item.category}</span>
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
