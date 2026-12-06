import React from 'react';

const severityConfig = {
  LOW: { label: 'Low', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  MEDIUM: { label: 'Medium', bg: 'bg-amber-50 text-amber-800 border-amber-200' },
  HIGH: { label: 'High', bg: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold' },
  CRITICAL: { label: 'Critical', bg: 'bg-rose-100 text-rose-800 border-rose-300 font-bold' },
};

export default function SeverityBadge({ severity, className = '' }) {
  const config = severityConfig[severity] || severityConfig.MEDIUM;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${config.bg} ${className}`}
    >
      {config.label}
    </span>
  );
}
