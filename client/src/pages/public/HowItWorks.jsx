import React from 'react';
import { Camera, Sparkles, Send, CheckCircle2, UserCheck, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Citizen Captures Evidence',
      desc: 'Take a picture, record an audio message, or type a brief description. The system records your precise geolocation.',
      icon: Camera,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      num: '02',
      title: 'AI Analysis & Duplicate Check',
      desc: 'Our multimodal AI suggests category, severity, and department, while searching within a 300-meter radius for existing complaints.',
      icon: Sparkles,
      color: 'bg-indigo-100 text-indigo-700',
    },
    {
      num: '03',
      title: 'Review & Explicit Submission',
      desc: 'You can adjust category, severity, and location. You explicitly review the draft before generating your official CIV complaint tracking ID.',
      icon: Send,
      color: 'bg-sky-100 text-sky-700',
    },
    {
      num: '04',
      title: 'Authority Triage & Action',
      desc: 'The responsible municipal department assigns an officer. Work moves to IN_PROGRESS with real-time status updates.',
      icon: UserCheck,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      num: '05',
      title: 'Resolution Evidence & AI Verification',
      desc: 'The officer uploads photo evidence of the completed repair. AI provides an advisory before-and-after assessment.',
      icon: CheckCircle2,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      num: '06',
      title: 'Citizen Closure & Feedback',
      desc: 'You inspect the after-repair photo on your phone. Confirm and rate the service, or reopen the complaint if the problem persists.',
      icon: Flame,
      color: 'bg-amber-100 text-amber-700',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          How CivicAI Works
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
          A step-by-step breakdown of how multimodal AI transforms civic problem management from submission to confirmed citizen closure.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.num} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 relative group">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-slate-300 group-hover:text-civic-500 transition-colors">
                  {s.num}
                </span>
                <div className={`p-2.5 rounded-xl ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="font-bold text-slate-900 text-base">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="text-center pt-4">
        <Link
          to="/citizen/report"
          className="inline-flex items-center gap-2 px-6 py-3 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl shadow-xs transition-colors text-sm"
        >
          Try Citizen Reporting Flow
        </Link>
      </div>
    </div>
  );
}
