import React from 'react';

const statusConfig = {
  SUBMITTED: { label: 'Submitted', bg: 'bg-blue-100 text-blue-800 border-blue-200' },
  AI_ANALYZED: { label: 'AI Analyzed', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  ASSIGNED: { label: 'Assigned', bg: 'bg-purple-100 text-purple-800 border-purple-200' },
  ACCEPTED: { label: 'Accepted', bg: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse' },
  RESOLVED: { label: 'Resolved', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  CITIZEN_VERIFICATION: { label: 'Citizen Verification', bg: 'bg-teal-100 text-teal-800 border-teal-200 font-semibold' },
  CLOSED: { label: 'Closed', bg: 'bg-slate-100 text-slate-700 border-slate-300' },
  REOPENED: { label: 'Reopened', bg: 'bg-rose-100 text-rose-800 border-rose-300 font-semibold' },
  ESCALATION_REQUIRED: { label: 'Escalation Required', bg: 'bg-red-100 text-red-900 border-red-300 font-bold' },
};

export default function StatusBadge({ status, className = '' }) {
  const config = statusConfig[status] || { label: status, bg: 'bg-gray-100 text-gray-800 border-gray-200' };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-75"></span>
      {config.label}
    </span>
  );
}
