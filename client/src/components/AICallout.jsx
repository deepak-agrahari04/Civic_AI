import React from 'react';
import { Sparkles, Info, ShieldAlert } from 'lucide-react';

export default function AICallout({ analysis, onApply, editable = false }) {
  if (!analysis) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-50/90 via-sky-50/50 to-white border border-indigo-200/80 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-indigo-100 mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-sm">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              CivicAI Intelligence Copilot
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full tracking-wider">
                Advisory Assistance
              </span>
            </h4>
            <p className="text-xs text-slate-500">
              Predictions are algorithmic estimates. Citizen and officer retain final authority.
            </p>
          </div>
        </div>
        {analysis.confidence && (
          <div className="text-right">
            <div className="text-xs text-slate-500">AI Confidence</div>
            <div className="text-sm font-bold text-indigo-700">
              {analysis.confidence}%
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div className="bg-white/90 p-3 rounded-lg border border-indigo-50">
          <span className="text-xs font-semibold text-slate-500 block mb-0.5">
            AI Detected Problem:
          </span>
          <span className="font-semibold text-slate-900">
            {analysis.detectedProblem || 'Civic infrastructure anomaly'}
          </span>
        </div>

        <div className="bg-white/90 p-3 rounded-lg border border-indigo-50">
          <span className="text-xs font-semibold text-slate-500 block mb-0.5">
            AI Suggested Category:
          </span>
          <span className="font-bold text-sky-800">
            {analysis.suggestedCategory || 'Other'}
          </span>
        </div>

        <div className="bg-white/90 p-3 rounded-lg border border-indigo-50">
          <span className="text-xs font-semibold text-slate-500 block mb-0.5">
            AI Estimated Severity:
          </span>
          <span className="font-semibold text-amber-700">
            {analysis.estimatedSeverity || 'MEDIUM'}
          </span>
        </div>

        <div className="bg-white/90 p-3 rounded-lg border border-indigo-50">
          <span className="text-xs font-semibold text-slate-500 block mb-0.5">
            AI Suggested Department:
          </span>
          <span className="font-semibold text-slate-800">
            {analysis.suggestedDepartment || 'Municipal Corporation'}
          </span>
        </div>
      </div>

      {analysis.generatedSummary && (
        <div className="mt-3 bg-white/90 p-3 rounded-lg border border-indigo-50">
          <span className="text-xs font-semibold text-slate-500 block mb-1">
            AI Drafted Summary:
          </span>
          <p className="text-xs text-slate-700 leading-relaxed italic">
            "{analysis.generatedSummary}"
          </p>
        </div>
      )}
    </div>
  );
}
