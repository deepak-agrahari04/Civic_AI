import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Building2, Layers, Clock, ShieldCheck, Plus } from 'lucide-react';

export default function AdminAuthorities() {
  const [authorities, setAuthorities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [authRes, deptRes, catRes] = await Promise.all([
        api.get('/admin/authorities'),
        api.get('/admin/departments'),
        api.get('/admin/categories'),
      ]);
      setAuthorities(authRes.data.data || []);
      setDepartments(deptRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Authorities, Departments & Categories</h1>
        <p className="text-xs text-slate-500">Master configuration of municipal jurisdictions and routing hierarchies</p>
      </div>

      {/* Authorities Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-amber-600" />
          Configured Municipal Authorities
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {authorities.map((a) => (
            <div key={a._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">{a.name}</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700">
                  {a.code}
                </span>
              </div>
              <div className="text-xs text-slate-500 space-y-1">
                <div>Jurisdiction: <strong>{a.city}, {a.state}</strong></div>
                <div>Contact: <strong>{a.contactEmail}</strong></div>
                <div>Address: <strong>{a.address}</strong></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Departments Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-sky-600" />
          Operating Departments & Standard SLAs
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {departments.map((d) => (
            <div key={d._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{d.name}</span>
                <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold text-[10px]">
                  {d.code}
                </span>
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-2">{d.description}</p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400">Default Target SLA:</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-civic-600" />
                  {d.slaHoursDefault} Hours
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 14 Categories Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          Standardized Problem Categories (14 Types)
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {categories.map((c) => (
            <div key={c._id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <div className="font-bold text-xs text-slate-900">{c.name}</div>
              <div className="text-[10px] text-civic-600 font-semibold">{c.departmentCode}</div>
              <div className="text-[10px] text-slate-400">{c.slaHours}h SLA</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
