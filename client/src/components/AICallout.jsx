import React from 'react';
import { Sparkles } from 'lucide-react';

export default function AICallout({ analysis }) {
  if (!analysis) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-civic-50 text-civic-700 rounded-lg">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900">AI suggestions</h4>
            <p className="text-[11px] text-slate-500">Advisory estimate — people decide</p>
          </div>
        </div>
        {analysis.confidence && (
          <span className="px-2.5 py-0.5 bg-civic-50 text-civic-700 border border-civic-200 rounded-full text-[11px] font-bold whitespace-nowrap">
            Confidence {analysis.confidence}%
          </span>
        )}
      </div>

      <div className="divide-y divide-slate-100 text-xs">
        <div className="py-2 flex items-center justify-between gap-3">
          <span className="text-slate-500">Category</span>
          <span className="font-bold text-slate-900">{analysis.suggestedCategory || 'Other'}</span>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <span className="text-slate-500">Severity</span>
          <span className="font-bold text-slate-900">{analysis.estimatedSeverity || 'MEDIUM'}</span>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <span className="text-slate-500">Department</span>
          <span className="font-bold text-slate-900 text-right">{analysis.suggestedDepartment || 'Municipal Department'}</span>
        </div>
      </div>

      {analysis.generatedSummary && (
        <p className="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 leading-relaxed">
          {analysis.generatedSummary}
        </p>
      )}
    </div>
  );
}
