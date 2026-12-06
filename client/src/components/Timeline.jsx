import React from 'react';
import { Check, RefreshCw, Flame } from 'lucide-react';

const STEPS = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'AI_ANALYZED', label: 'AI analyzed' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'IN_PROGRESS', label: 'Work started' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'CITIZEN_VERIFICATION', label: 'Verification' },
  { key: 'CLOSED', label: 'Closed' },
];

export default function Timeline({ currentStatus }) {
  const isReopened = currentStatus === 'REOPENED';
  const isEscalated = currentStatus === 'ESCALATION_REQUIRED';
  const currentIndex = STEPS.findIndex((s) => s.key === currentStatus);
  const resolvedIndex = currentIndex === -1 ? (isReopened ? 4 : isEscalated ? 4 : 0) : currentIndex;

  return (
    <div className="w-full space-y-3">
      {isReopened && (
        <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium">
          <RefreshCw className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>Complaint reopened by citizen for secondary review.</span>
        </div>
      )}

      {isEscalated && (
        <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl text-xs font-medium">
          <Flame className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>Escalation flagged: SLA threshold exceeded.</span>
        </div>
      )}

      {/* Clean vertical 8-stage timeline matching Screen 13 */}
      <ol className="space-y-2.5">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < resolvedIndex || currentStatus === 'CLOSED';
          const isCurrent = idx === resolvedIndex && currentStatus !== 'CLOSED';

          return (
            <li key={step.key} className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 transition-colors ${
                  isCompleted
                    ? 'bg-civic-700 text-white'
                    : isCurrent
                    ? 'bg-civic-500 text-white ring-4 ring-civic-100'
                    : 'bg-white text-slate-400 border border-slate-300'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-xs sm:text-sm ${
                  isCurrent
                    ? 'font-bold text-slate-900'
                    : isCompleted
                    ? 'font-semibold text-slate-800'
                    : 'text-slate-400 font-medium'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
