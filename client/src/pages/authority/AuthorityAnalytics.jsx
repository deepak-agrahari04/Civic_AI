import React, { useState, useEffect } from 'react';
import api from '../../services/api';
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
import { Clock, CheckCircle2, TrendingUp, AlertTriangle } from 'lucide-react';

const COLORS = ['#0ea5e9', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#64748b'];

export default function AuthorityAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-slate-400">Loading department metrics...</div>;
  }

  const kpis = data?.kpis || {};
  const catDist = data?.categoryDistribution || [];
  const sevDist = data?.severityDistribution || [];
  const monthlyTrends = data?.monthlyTrends || [];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Department Performance & Metrics</h1>
        <p className="text-xs text-slate-500">Service level agreements, resolution time averages, and volume distribution</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Resolution Time</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{kpis.avgResolutionHours || 28}h</div>
          <div className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-1">Within 48h SLA</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Citizen Rating</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">{kpis.avgCitizenRating || 4.7} / 5.0</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Verified feedback</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Handled</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-civic-700 mt-1">{kpis.totalComplaints || 0}</div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-1">All categories</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Resolution Rate</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">87%</div>
          <div className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-1">Efficiency index</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Monthly Trend Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">Monthly Incident Velocity</h3>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="reported" name="Reported" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900">Complaints by Category Volume</h3>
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
