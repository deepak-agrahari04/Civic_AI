import React from 'react';
import { Link } from 'react-router-dom';
import { Train } from 'lucide-react';
import PageHeader from '../../components/PageHeader';

export default function Features() {
  const featuresList = [
    {
      title: 'Multimodal reporting',
      desc: 'Text, image, video and voice',
    },
    {
      title: 'AI analysis',
      desc: 'Category and severity estimates',
    },
    {
      title: 'Related reports',
      desc: 'Possible duplicates are flagged',
    },
    {
      title: 'Live timeline',
      desc: 'Follow each stage',
    },
    {
      title: 'Hotspot maps',
      desc: 'Patterns in complaint data',
    },
    {
      title: 'Resolution check',
      desc: 'Advisory before and after review',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Features"
        subtitle="Built for the full loop"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {featuresList.map((f) => (
            <div
              key={f.title}
              className="bg-white rounded-xl border border-slate-200 p-4 space-y-1 shadow-2xs"
            >
              <h2 className="font-bold text-sm text-slate-900">{f.title}</h2>
              <p className="text-xs text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Preserved AI Travel Assistant Card (no login required) */}
        <div className="bg-civic-50 rounded-2xl border-2 border-civic-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-civic-700 text-white flex items-center justify-center">
                <Train className="w-4 h-4" />
              </div>
              <h2 className="font-bold text-sm text-slate-900">AI Travel Assistant</h2>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-civic-800 bg-civic-100 px-2 py-0.5 rounded-full">
              No login
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Get simple metro routes, train information, and station directions through an easy AI chatbot.
          </p>
          <Link
            to="/travel"
            className="w-full py-2.5 px-4 bg-civic-700 hover:bg-civic-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center active-press"
          >
            Start Travelling
          </Link>
        </div>
      </div>
    </div>
  );
}
