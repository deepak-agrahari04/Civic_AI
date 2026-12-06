import React from 'react';
import PageHeader from '../../components/PageHeader';

export default function About() {
  const goals = [
    {
      title: 'Easier reporting',
      desc: 'Text, photo, video or voice',
    },
    {
      title: 'Less manual sorting',
      desc: 'Suggested category and routing',
    },
    {
      title: 'Transparent tracking',
      desc: 'Every status change is visible',
    },
    {
      title: 'Human control',
      desc: 'Final decisions stay with people',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="About CivicAI"
        subtitle="AI assists, people decide"
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-4">
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">Our goals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {goals.map((g) => (
              <div
                key={g.title}
                className="bg-white rounded-xl border border-slate-200 p-4 space-y-1 shadow-2xs"
              >
                <h3 className="font-bold text-sm text-slate-900">{g.title}</h3>
                <p className="text-xs text-slate-500">{g.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-500">
          Authority routing uses a mock integration in this prototype.
        </div>
      </div>
    </div>
  );
}
