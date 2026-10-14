import React from 'react';
import { ShieldCheck, Target, Users, Sparkles, Building2 } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-civic-100 text-civic-800 rounded-full text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          About CivicAI
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Reinventing Civic Complaint Intelligence
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
          CivicAI is a college-project-ready full-stack platform designed to eliminate friction in civic grievance reporting through multimodal AI assistance while preserving strict human governance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Citizen-First Design</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Report issues in seconds without navigating complex bureaucratic forms. Use photos, audio recordings, or voice descriptions with automated map pin placement.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Assisted, Not Autonomous</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            AI provides category recommendations, duplicate warnings, and draft wording. Citizens review and approve submissions, and officers confirm assignments.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Closed-Loop Verification</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Officers upload before-and-after proof of repair. The reporting citizen must confirm the resolution before a complaint is officially closed.
          </p>
        </div>
      </div>
    </div>
  );
}
