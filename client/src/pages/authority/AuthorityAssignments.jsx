import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import { Eye, UserCheck, Calendar, MapPin } from 'lucide-react';

export default function AuthorityAssignments() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyAssignments();
  }, []);

  const fetchMyAssignments = async () => {
    try {
      const res = await api.get('/complaints', { params: { scope: 'assigned_to_me' } });
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">My Assigned Complaints</h1>
        <p className="text-xs text-slate-500">Cases specifically allocated to your field badge for repair and resolution</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading assignments...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">No Complaints Assigned Currently</h4>
            <p className="text-xs text-slate-400">Check the open triage queue to pick up new incoming reports.</p>
            <Link
              to="/authority/complaints"
              className="inline-block mt-2 px-4 py-2 bg-civic-600 text-white rounded-xl text-xs font-bold"
            >
              Go to Triage Queue
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-6">ID & Date</th>
                    <th className="py-3 px-6">Title & Category</th>
                    <th className="py-3 px-6">Location</th>
                    <th className="py-3 px-6">Severity</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{item.complaintId}</div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-6 max-w-xs">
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
                          className="px-3.5 py-1.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-lg text-xs transition-colors inline-flex items-center gap-1 shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden divide-y divide-slate-100">
              {complaints.map((item) => (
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
                      <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1">{item.title}</h3>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{item.location?.landmark || item.location?.address}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        <StatusBadge status={item.status} />
                        <SeverityBadge severity={item.severity} />
                      </div>
                    </div>
                    <div className="flex-shrink-0 self-center">
                      <div className="p-2 bg-civic-50 text-civic-700 rounded-xl">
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
