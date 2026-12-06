import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/PageHeader';

export default function HowItWorks() {
  const { user } = useAuth();

  const steps = [
    'Capture photo, voice or text',
    'Confirm your location',
    'Review AI suggestions',
    'Submit your complaint',
    'Officer takes action',
    'Resolution evidence is uploaded',
    'You confirm or reopen',
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="How it works"
        subtitle="From report to closure"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-2xs">
          {steps.map((step, idx) => (
            <div key={idx} className="p-3.5 sm:p-4 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-civic-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </div>
              <span className="text-sm font-medium text-slate-800">{step}</span>
            </div>
          ))}
        </div>

        <Link
          to={user ? '/citizen/report' : '/login'}
          className="w-full py-3.5 px-4 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center active-press"
        >
          Start a report
        </Link>
      </div>
    </div>
  );
}
