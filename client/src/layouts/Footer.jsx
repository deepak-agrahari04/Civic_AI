import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="hidden sm:block bg-white text-slate-500 py-6 border-t border-slate-200 text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-700 font-bold">
          <div className="w-6 h-6 rounded-md bg-civic-700 text-white flex items-center justify-center">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <span>CivicAI</span>
          <span className="font-normal text-slate-400">· College prototype. Mock government integration.</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-medium">
          <Link to="/" className="hover:text-civic-700">Home</Link>
          <Link to="/about" className="hover:text-civic-700">About</Link>
          <Link to="/how-it-works" className="hover:text-civic-700">How it works</Link>
          <Link to="/features" className="hover:text-civic-700">Features</Link>
          <Link to="/travel" className="hover:text-civic-700">AI Travel Assistant</Link>
          <Link to="/contact" className="hover:text-civic-700">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
