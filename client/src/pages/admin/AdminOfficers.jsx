import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import { Plus } from 'lucide-react';

export default function AdminOfficers() {
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [authorities, setAuthorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: '',
    authority: '',
    designation: 'Field Officer',
    badgeId: '',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/officers'),
      api.get('/admin/departments'),
      api.get('/admin/authorities'),
    ])
      .then(([offRes, deptRes, authRes]) => {
        setOfficers(offRes.data.data || []);
        const depts = deptRes.data.data || [];
        const auths = authRes.data.data || [];
        setDepartments(depts);
        setAuthorities(auths);
        if (!form.department && depts.length > 0) {
          setForm((prev) => ({
            ...prev,
            department: depts[0]._id,
            authority: auths[0]?._id || '',
          }));
        }
      })
      .catch((err) => console.error('Failed to load officers:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleOnDuty = async (officer) => {
    setTogglingId(officer._id);
    try {
      const nextDuty = officer.onDuty === false;
      const res = await api.patch(`/admin/users/${officer._id}/status`, {
        onDuty: nextDuty,
      });
      if (res.data?.data) {
        setOfficers((prev) =>
          prev.map((o) => (o._id === officer._id ? { ...o, onDuty: res.data.data.onDuty } : o))
        );
      }
    } catch (err) {
      console.error('Failed to update officer duty state:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleAddOfficer = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password || undefined,
        role: 'officer',
        phone: form.phone.trim(),
        department: form.department || undefined,
        authority: form.authority || undefined,
        designation: form.designation.trim() || 'Field Officer',
        badgeId: form.badgeId.trim() || undefined,
        onDuty: true,
      });
      setModalOpen(false);
      setForm((prev) => ({
        ...prev,
        name: '',
        email: '',
        password: '',
        phone: '',
        badgeId: '',
      }));
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not create officer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Officers"
        subtitle={`${officers.length} officers`}
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading officers...
          </div>
        ) : officers.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No officers registered yet.
          </div>
        ) : (
          <div className="space-y-2">
            {officers.map((officer) => {
              const onDuty = officer.onDuty !== false;
              const deptName = officer.department?.name || 'General Operations';
              const openCount = officer.openCasesCount ?? 0;

              return (
                <div
                  key={officer._id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{officer.name}</div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {deptName} · {openCount} open
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={togglingId === officer._id}
                    onClick={() => toggleOnDuty(officer)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-colors ${
                      onDuty
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {onDuty ? 'On duty' : 'Leave'}
                  </button>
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
          <span>Add officer</span>
        </button>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add officer"
        subtitle="Assign officer to a department and authority"
      >
        <form onSubmit={handleAddOfficer} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="off-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Officer name
            </label>
            <input
              id="off-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Rajesh Singh"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Officer name is required.</p>
          </div>

          <div className="civic-field">
            <label htmlFor="off-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Official email
            </label>
            <input
              id="off-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="officer@civicai.org"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Enter a valid email address.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="off-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <select
                id="off-dept"
                name="department"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="civic-field">
              <label htmlFor="off-auth" className="block text-xs font-semibold text-slate-700 mb-1">
                Authority
              </label>
              <select
                id="off-auth"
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
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="off-badge" className="block text-xs font-semibold text-slate-700 mb-1">
                Badge ID
              </label>
              <input
                id="off-badge"
                name="badgeId"
                type="text"
                value={form.badgeId}
                onChange={(e) => setForm({ ...form, badgeId: e.target.value })}
                placeholder="OFF-104"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="civic-field">
              <label htmlFor="off-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Phone
              </label>
              <input
                id="off-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98110..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="civic-field">
            <label htmlFor="off-pass" className="block text-xs font-semibold text-slate-700 mb-1">
              Temporary password
            </label>
            <input
              id="off-pass"
              name="password"
              type="password"
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              placeholder="Enter a temporary password"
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
              {saving ? 'Adding...' : 'Add officer'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
