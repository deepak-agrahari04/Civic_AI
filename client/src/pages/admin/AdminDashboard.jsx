import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  Flame,
  Cpu,
  Building2,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#0ea5e9', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const kpis = data?.kpis || {};
  const catDist = data?.categoryDistribution || [];
  const monthlyTrends = data?.monthlyTrends || [];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-2xl p-5 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 border border-slate-800">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 text-amber-400 text-xs font-bold border border-amber-800/60">
            <Building2 className="w-3.5 h-3.5" />
            Metropolitan Administrative Headquarters
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Municipal Command & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            City-wide oversight of municipal maintenance, AI routing telemetry, spatial hotspots, and inter-departmental SLA compliance.
          </p>
        </div>

        <div className="flex gap-2 sm:gap-3">
          <Link
            to="/admin/analytics"
            className="flex-1 sm:flex-none px-3.5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <Flame className="w-4 h-4" />
            <span>Hotspots</span>
          </Link>
          <Link
            to="/admin/ai-monitor"
            className="flex-1 sm:flex-none px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-sky-400 font-bold rounded-xl text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <Cpu className="w-4 h-4" />
            <span>AI Telemetry</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Grievances</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{kpis.totalComplaints || 0}</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Logged in zones</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Escalated Tickets</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">{kpis.escalatedComplaints || 1}</div>
          <div className="text-[10px] sm:text-[11px] text-rose-600 font-semibold mt-1">SLA breached</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-civic-600 uppercase tracking-wider">Active Officers</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-civic-700 mt-1">{kpis.totalOfficers || 2}</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-1">5 departments</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Avg Resolution</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{kpis.avgResolutionHours || 28}h</div>
          <div className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-1">Citizen confirmed</div>
        </div>
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Link
          to="/admin/analytics"
          className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-400 transition-all group flex items-start gap-3 sm:gap-4 active-press"
        >
          <div className="p-2.5 sm:p-3 bg-amber-50 text-amber-700 rounded-xl group-hover:scale-105 transition-transform flex-shrink-0">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1">
              Civic Hotspot Center <ArrowRight className="w-3.5 h-3.5" />
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Analyze spatial complaint clusters and recurring infrastructure bottlenecks.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/ai-monitor"
          className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-sky-400 transition-all group flex items-start gap-3 sm:gap-4 active-press"
        >
          <div className="p-2.5 sm:p-3 bg-sky-50 text-sky-700 rounded-xl group-hover:scale-105 transition-transform flex-shrink-0">
            <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1">
              AI Activity & Telemetry <ArrowRight className="w-3.5 h-3.5" />
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect model inference speeds, classification confidence, and duplicate detection hit rates.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/authorities"
          className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-purple-400 transition-all group flex items-start gap-3 sm:gap-4 active-press"
        >
          <div className="p-2.5 sm:p-3 bg-purple-50 text-purple-700 rounded-xl group-hover:scale-105 transition-transform flex-shrink-0">
            <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1">
              Departments & Roster <ArrowRight className="w-3.5 h-3.5" />
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage municipal corporation entities, categories, and field officer badge allocations.
            </p>
          </div>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">City-Wide 6-Month Influx Trends</h3>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="reported" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Complaints Inflow" />
                <Bar dataKey="resolved" fill="#10b981" radius={[4, 4, 0, 0]} name="Resolved & Closed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">Issue Distribution Across Categories</h3>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={catDist}
                  cx="50%"
                  cy="50%"
                  outerRadius={65}
                  fill="#8884d8"
                  dataKey="count"
                  nameKey="name"
                >
                  {catDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
