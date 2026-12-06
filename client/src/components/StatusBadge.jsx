import React from 'react';

const statusConfig = {
  SUBMITTED: { label: 'New', bg: 'bg-slate-100 text-slate-700 border-slate-200' },
  AI_ANALYZED: { label: 'AI analyzed', bg: 'bg-sky-50 text-sky-800 border-sky-200' },
  ASSIGNED: { label: 'Assigned', bg: 'bg-slate-100 text-slate-700 border-slate-200' },
  ACCEPTED: { label: 'Accepted', bg: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  IN_PROGRESS: { label: 'In progress', bg: 'bg-amber-50 text-amber-800 border-amber-200' },
  RESOLVED: { label: 'Resolved', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CITIZEN_VERIFICATION: { label: 'Needs check', bg: 'bg-amber-50 text-amber-800 border-amber-200 font-semibold' },
  CLOSED: { label: 'Closed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REOPENED: { label: 'Reopened', bg: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold' },
  ESCALATION_REQUIRED: { label: 'Escalated', bg: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' },
  OVERDUE: { label: 'Overdue', bg: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' },
};

export default function StatusBadge({ status, overdue = false, className = '' }) {
  const effectiveKey =
    overdue && !['RESOLVED', 'CLOSED', 'CITIZEN_VERIFICATION'].includes(status)
      ? 'OVERDUE'
      : status;

  const config = statusConfig[effectiveKey] || {
    label: status,
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${config.bg} ${className}`}
    >
      {config.label}
    </span>
  );
}
