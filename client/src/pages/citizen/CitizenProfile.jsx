import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Phone, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function CitizenProfile() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-civic-100 text-civic-700 font-extrabold text-2xl flex items-center justify-center border-2 border-civic-200">
            {user?.name?.charAt(0) || 'C'}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{user?.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-sky-100 text-sky-800">
                Verified Citizen
              </span>
              <span className="text-xs text-slate-400">Civic Contributor</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="text-slate-400 block mb-0.5">Email Address</label>
            <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>{user?.email}</span>
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-0.5">Contact Number</label>
            <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{user?.phone || '+91-9876543210 (Demo record)'}</span>
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-0.5">Registered Municipal Zone</label>
            <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-civic-600" />
              <span>Zone 3 - Central Municipal Ward 42</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
