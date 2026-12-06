import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import { Plus } from 'lucide-react';

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [authorities, setAuthorities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    code: '',
    authority: '',
    slaHoursDefault: 48,
    contactEmail: '',
    description: '',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/admin/departments'), api.get('/admin/authorities')])
      .then(([deptRes, authRes]) => {
        setDepartments(deptRes.data.data || []);
        const authList = authRes.data.data || [];
        setAuthorities(authList);
        if (!form.authority && authList.length > 0) {
          setForm((prev) => ({ ...prev, authority: authList[0]._id }));
        }
      })
      .catch((err) => console.error('Failed to load departments:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/departments', {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        authority: form.authority || undefined,
        slaHoursDefault: Number(form.slaHoursDefault) || 48,
        contactEmail: form.contactEmail.trim() || undefined,
        description: form.description.trim() || undefined,
      });
      setModalOpen(false);
      setForm((prev) => ({
        ...prev,
        name: '',
        code: '',
        slaHoursDefault: 48,
        contactEmail: '',
        description: '',
      }));
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not add department.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Departments"
        subtitle="Routing targets"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading departments...
          </div>
        ) : departments.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No departments configured.
          </div>
        ) : (
          <div className="space-y-2">
            {departments.map((dept) => {
              const officerCount = dept.officerCount ?? 0;
              return (
                <div
                  key={dept._id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{dept.name}</div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {officerCount} {officerCount === 1 ? 'officer' : 'officers'} · SLA{' '}
                      {dept.slaHoursDefault || 48}h
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {dept.code}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full py-3 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add department</span>
        </button>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add department"
        subtitle="Define a department routing target and SLA"
      >
        <form onSubmit={handleAddDepartment} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="dept-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Department name
            </label>
            <input
              id="dept-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Roads & Highways"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Department name is required.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="dept-code" className="block text-xs font-semibold text-slate-700 mb-1">
                Code
              </label>
              <input
                id="dept-code"
                name="code"
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ROADS"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm uppercase"
              />
              <p className="error-msg">Code is required.</p>
            </div>

            <div className="civic-field">
              <label htmlFor="dept-sla" className="block text-xs font-semibold text-slate-700 mb-1">
                Default SLA (hours)
              </label>
              <input
                id="dept-sla"
                name="slaHoursDefault"
                type="number"
                min={1}
                max={720}
                required
                value={form.slaHoursDefault}
                onChange={(e) => setForm({ ...form, slaHoursDefault: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="civic-field">
            <label htmlFor="dept-auth" className="block text-xs font-semibold text-slate-700 mb-1">
              Parent authority
            </label>
            <select
              id="dept-auth"
              name="authority"
              value={form.authority}
              onChange={(e) => setForm({ ...form, authority: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="">Select authority</option>
              {authorities.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="civic-field">
            <label htmlFor="dept-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Scope notes (optional)
            </label>
            <textarea
              id="dept-desc"
              name="description"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Handles potholes, surface damage, footpaths..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-xs font-bold disabled:opacity-60"
            >
              {saving ? 'Adding...' : 'Add department'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
