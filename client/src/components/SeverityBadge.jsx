import React from 'react';

const severityConfig = {
  LOW: { label: 'Low', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  MEDIUM: { label: 'Medium', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  HIGH: { label: 'High', bg: 'bg-orange-50 text-orange-700 border-orange-200 font-medium' },
  CRITICAL: { label: 'Critical', bg: 'bg-rose-100 text-rose-800 border-rose-300 font-bold' },
};

export default function SeverityBadge({ severity, className = '' }) {
  const config = severityConfig[severity] || severityConfig.MEDIUM;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border ${config.bg} ${className}`}
    >
      {config.label}
    </span>
  );
}
