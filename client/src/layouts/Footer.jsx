import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
      <footer className="hidden min-[640px]:block bg-slate-900 text-slate-400 py-8 sm:py-10 border-t border-slate-800 text-xs">      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-white font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-civic-500 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span>CivicAI</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              AI-Powered Civic Intelligence & Multimodal Complaint Management Platform. Bridging the gap between citizens and municipal authorities.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Platform Navigation</h4>
            <ul className="space-y-2">
              <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="/features" className="hover:text-white transition-colors">Key Features</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">About CivicAI</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Demo Portals</h4>
            <ul className="space-y-2">
              <li><a href="/login" className="hover:text-white transition-colors">Citizen Experience</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">Authority Officer Workbench</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">City Administrator Center</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Governance & Prototype Note</h4>
            <p className="text-slate-400 leading-relaxed mb-2">
              This application is an educational prototype utilizing <code className="text-sky-400">MockGovernmentIntegrationService</code> for downstream departmental routing.
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-slate-800 text-sky-300 border border-slate-700">
              Closed-Loop Citizen Verification
            </span>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} CivicAI Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-1 mt-2 md:mt-0">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> for civic empowerment & transparent governance.
          </div>
        </div>
      </div>
    </footer>
  );
}
