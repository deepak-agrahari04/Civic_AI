import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MapPin, CheckCircle, ArrowRight, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="space-y-12 sm:space-y-16 py-6 sm:py-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold uppercase tracking-wider border border-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-civic-600" />
              AI-Powered Civic Intelligence Platform
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Report civic issues.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-civic-600 to-sky-500">
                AI classifies &amp; routes.
              </span>{' '}
              Authorities resolve.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Empowering citizens to capture potholes, garbage piles, broken lights, and water leaks using photo, video, voice, and GPS. AI assists with automatic categorization, duplicate prevention, and transparent resolution verification.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                to={user ? `/${user.role}/dashboard` : '/citizen/report'}
                className="px-6 py-3.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Report an Issue Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl border border-slate-200 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Explore Live Demo</span>
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-5 border-t border-slate-200/80">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900">100%</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium leading-tight">Multimodal Input (Text/Audio/Photo)</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-civic-600">300m</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium leading-tight">Duplicate Detection Radius</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 leading-tight">Closed-Loop</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium leading-tight">Citizen Resolution Verify</div>
              </div>
            </div>
          </div>

          {/* Feature Card Graphic */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm sm:max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Citizen Flow</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                  Step 3 of 4: AI Analysis
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex gap-3 items-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                  <img
                    src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=200&q=80"
                    alt="Road issue"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs space-y-0.5 min-w-0">
                  <div className="font-bold text-slate-900 truncate">Dangerous Pothole on Ring Road</div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-civic-600 flex-shrink-0" />
                    <span className="truncate">Near Metro Pillar 42</span>
                  </div>
                </div>
              </div>

              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sky-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-civic-600" />
                    CivicAI Assistant
                  </span>
                  <span className="font-bold text-civic-700 whitespace-nowrap">94% Confidence</span>
                </div>
                <div className="text-slate-700">
                  Suggested: <strong>Pothole (Road Deterioration)</strong>
                </div>
                <div className="text-slate-700">
                  Routing: <strong>Public Works Dept (PWD)</strong>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Nearby duplicate check: Found 1 potential report 45m away.</span>
              </div>

              <Link
                to="/citizen/report"
                className="w-full block text-center py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-lg text-xs transition-colors"
              >
                Try Multimodal Reporting
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Loop Section */}
      <section className="bg-white py-12 sm:py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              The Closed-Loop Civic Journey
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              From the instant a citizen detects a hazard to verified on-ground completion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                num: '1',
                color: 'civic',
                title: 'Multimodal Report',
                desc: 'Capture photo/video, voice description, or typed notes with real-time GPS coordinate snapping.',
              },
              {
                num: '2',
                color: 'sky',
                title: 'AI Triage & Routing',
                desc: 'AI categorizes the hazard, scores severity, flags nearby duplicates, and maps to the responsible department.',
              },
              {
                num: '3',
                color: 'purple',
                title: 'Officer Action & Proof',
                desc: 'Assigned field officer accepts the work, performs repairs, and uploads mandatory photographic evidence.',
              },
              {
                num: '4',
                color: 'emerald',
                title: 'Citizen Verification',
                desc: 'AI compares before/after photos with advisory analysis. The reporting citizen confirms closure or reopens.',
              },
            ].map(({ num, color, title, desc }) => (
              <div key={num} className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className={`w-10 h-10 rounded-xl bg-${color}-100 text-${color}-700 font-bold flex items-center justify-center text-sm`}>
                  {num}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
