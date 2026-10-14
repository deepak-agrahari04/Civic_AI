import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import { PlusCircle, Clock, CheckCircle2, AlertTriangle, ArrowRight, Eye, Sparkles, MapPin } from 'lucide-react';

export default function CitizenDashboard() {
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
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalCount = complaints.length;
  const inProgressCount = complaints.filter((c) => ['ACCEPTED', 'IN_PROGRESS'].includes(c.status)).length;
  const awaitingVerification = complaints.filter((c) => c.status === 'CITIZEN_VERIFICATION');
  const closedCount = complaints.filter((c) => ['CLOSED', 'RESOLVED'].includes(c.status)).length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-civic-700 via-civic-600 to-sky-600 rounded-2xl p-5 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            Citizen Civic Intelligence Portal
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Citizen'}!
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
            Track your reports in real-time, review municipal officer actions, and verify on-ground repair quality.
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="px-5 py-3 bg-white text-civic-800 hover:bg-sky-50 font-bold rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-civic-600" />
          <span>Report New Problem</span>
        </Link>
      </div>

      {/* Urgent Action Banner */}
      {awaitingVerification.length > 0 && (
        <div className="p-4 bg-teal-50 border-2 border-teal-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-teal-600 text-white rounded-xl flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-teal-900">
                Action Required: {awaitingVerification.length} Report(s) Completed by Municipal Officer
              </h4>
              <p className="text-xs text-teal-700 mt-0.5">
                Resolution evidence uploaded for <strong>{awaitingVerification[0].title}</strong>. Please confirm repair quality.
              </p>
            </div>
          </div>
          <Link
            to={`/citizen/complaints/${awaitingVerification[0]._id}`}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors whitespace-nowrap flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Verify Evidence</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Metric Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Reports</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{totalCount}</div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">In Progress</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">{inProgressCount}</div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-teal-600 uppercase tracking-wider">Needs Verify</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-700 mt-1">{awaitingVerification.length}</div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Closed</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{closedCount}</div>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">My Recent Submissions</h3>
            <p className="text-xs text-slate-500">Chronological history of civic issues you reported</p>
          </div>
          <Link
            to="/citizen/complaints"
            className="text-xs font-bold text-civic-600 hover:text-civic-800 flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="p-10 sm:p-12 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">No Complaints Reported Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Notice a pothole, broken streetlight, or garbage dump? Submit your first report with AI assistance.
            </p>
            <Link
              to="/citizen/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-civic-600 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-civic-700 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Report Issue
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table — hidden on mobile */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">ID &amp; Date</th>
                    <th className="py-3 px-5">Issue &amp; Category</th>
                    <th className="py-3 px-5">Location</th>
                    <th className="py-3 px-5">Severity</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.slice(0, 5).map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{item.complaintId}</div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-slate-900 line-clamp-1">{item.title}</div>
                        <div className="text-[11px] text-slate-500">{item.category}</div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="text-slate-600 flex items-center gap-1 line-clamp-1">
                          <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span>{item.location?.landmark || item.location?.address || 'Coordinates provided'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <SeverityBadge severity={item.severity} />
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <Link
                          to={`/citizen/complaints/${item._id}`}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-civic-50 hover:text-civic-700 text-slate-700 rounded-lg font-bold text-xs transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards — shown only on mobile */}
            <div className="sm:hidden divide-y divide-slate-100">
              {complaints.slice(0, 5).map((item) => (
                <Link
                  key={item._id}
                  to={`/citizen/complaints/${item._id}`}
                  className="block px-4 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{item.title}</div>
                      <div className="text-[11px] text-slate-500 font-semibold">{item.complaintId}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{item.location?.landmark || item.location?.address || 'Coordinates provided'}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        <StatusBadge status={item.status} />
                        <SeverityBadge severity={item.severity} />
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-[10px] text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                      <div className="mt-2 p-1.5 bg-slate-100 rounded-lg inline-flex">
                        <Eye className="w-4 h-4 text-slate-500" />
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
