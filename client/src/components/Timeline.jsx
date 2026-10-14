import React from 'react';
import { CheckCircle2, Clock, AlertCircle, RefreshCw, Flame } from 'lucide-react';

const STEPS = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'AI_ANALYZED', label: 'AI Analyzed' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'IN_PROGRESS', label: 'Work Started' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'CITIZEN_VERIFICATION', label: 'Verification' },
  { key: 'CLOSED', label: 'Closed' },
];

export default function Timeline({ currentStatus }) {
  const isReopened = currentStatus === 'REOPENED';
  const isEscalated = currentStatus === 'ESCALATION_REQUIRED';

  const currentIndex = STEPS.findIndex((s) => s.key === currentStatus);

  return (
    <div className="w-full py-2 sm:py-4">
      {/* Special State Banners */}
      {isReopened && (
        <div className="mb-3 sm:mb-4 flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs sm:text-sm font-medium">
          <RefreshCw className="w-4 h-4 animate-spin text-rose-600 flex-shrink-0" />
          <span>This complaint has been <strong>REOPENED</strong> by the citizen for secondary inspection.</span>
        </div>
      )}

      {isEscalated && (
        <div className="mb-3 sm:mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-900 rounded-xl text-xs sm:text-sm font-medium">
          <Flame className="w-4 h-4 text-red-600 animate-bounce flex-shrink-0" />
          <span><strong>ESCALATION REQUIRED:</strong> SLA threshold exceeded. Notified higher municipal authority.</span>
        </div>
      )}

      <div className="relative">
        {/* Desktop Horizontal View */}
        <div className="hidden md:flex items-center justify-between">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentIndex || currentStatus === 'CLOSED';
            const isCurrent = step.key === currentStatus;

            return (
              <div key={step.key} className="flex-1 flex flex-col items-center relative group">
                {idx !== 0 && (
                  <div
                    className={`absolute top-4 -left-1/2 w-full h-1 transition-colors ${
                      idx <= currentIndex ? 'bg-civic-500' : 'bg-slate-200'
                    }`}
                  />
                )}

                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all relative z-10 shadow-xs ${
                    isCurrent
                      ? 'bg-civic-600 text-white ring-4 ring-civic-100 scale-110'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-400 border-2 border-slate-200'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                <span
                  className={`text-[11px] mt-2 font-medium text-center ${
                    isCurrent
                      ? 'text-civic-700 font-bold'
                      : isCompleted
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Mobile Horizontal Progress Dots + Current Step Highlight */}
        <div className="md:hidden space-y-2.5">
          <div className="flex items-center gap-1.5 px-1">
            {STEPS.map((step, idx) => {
              const isCompleted = idx < currentIndex || currentStatus === 'CLOSED';
              const isCurrent = step.key === currentStatus;
              return (
                <div
                  key={step.key}
                  className={`flex-1 h-2 rounded-full transition-all ${
                    isCurrent
                      ? 'bg-civic-600 ring-2 ring-civic-300'
                      : isCompleted
                      ? 'bg-emerald-500'
                      : 'bg-slate-200'
                  }`}
                  title={step.label}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-slate-500 font-medium">
              Stage {Math.max(1, currentIndex + 1)} of 8:
            </span>
            <span className="font-extrabold text-civic-700 bg-civic-50 border border-civic-200 px-2 py-0.5 rounded-md">
              {STEPS[Math.max(0, currentIndex)]?.label || currentStatus}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
