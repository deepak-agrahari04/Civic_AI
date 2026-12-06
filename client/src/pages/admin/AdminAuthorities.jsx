import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import { Plus } from 'lucide-react';

export default function AdminAuthorities() {
  const [authorities, setAuthorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    code: '',
    type: 'Municipal',
    city: 'Greater Noida',
    state: 'Uttar Pradesh',
    contactEmail: '',
    contactPhone: '',
  });

  const fetchAuthorities = () => {
    setLoading(true);
    api
      .get('/admin/authorities')
      .then((res) => setAuthorities(res.data.data || []))
      .catch((err) => console.error('Failed to load authorities:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAuthorities();
  }, []);

  const toggleStatus = async (authItem) => {
    setTogglingId(authItem._id);
    try {
      const nextActive = authItem.isActive === false;
      const res = await api.patch(`/admin/authorities/${authItem._id}`, {
        isActive: nextActive,
      });
      if (res.data?.data) {
        setAuthorities((prev) =>
          prev.map((a) => (a._id === authItem._id ? { ...a, isActive: res.data.data.isActive } : a))
        );
      }
    } catch (err) {
      console.error('Failed to toggle authority:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleAddAuthority = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/authorities', {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        type: form.type,
        city: form.city.trim(),
        state: form.state.trim(),
        contactEmail: form.contactEmail.trim() || undefined,
        contactPhone: form.contactPhone.trim() || undefined,
      });
      setModalOpen(false);
      setForm({
        name: '',
        code: '',
        type: 'Municipal',
        city: 'Greater Noida',
        state: 'Uttar Pradesh',
        contactEmail: '',
        contactPhone: '',
      });
      fetchAuthorities();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not add authority.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Authorities"
        subtitle="Jurisdiction records"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading authorities...
          </div>
        ) : authorities.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No authorities found.
          </div>
        ) : (
          <div className="space-y-2">
            {authorities.map((authItem) => {
              const isActive = authItem.isActive !== false;
              const deptCount = authItem.departmentCount ?? 0;
              return (
                <div
                  key={authItem._id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{authItem.name}</div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {authItem.city || 'Region'} · {deptCount}{' '}
                      {deptCount === 1 ? 'department' : 'departments'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={togglingId === authItem._id}
                    onClick={() => toggleStatus(authItem)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {isActive ? 'Active' : 'Paused'}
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
          <span>Add authority</span>
        </button>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-xs text-slate-600">
          All authorities are mock entries for regional simulation.
        </div>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add authority"
        subtitle="Create a new municipal or regional authority record"
      >
        <form onSubmit={handleAddAuthority} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Authority name
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Greater Noida Industrial Development Authority"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Authority name is required.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="auth-code" className="block text-xs font-semibold text-slate-700 mb-1">
                Code
              </label>
              <input
                id="auth-code"
                name="code"
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="GNIDA"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm uppercase"
              />
              <p className="error-msg">Short code is required.</p>
            </div>

            <div className="civic-field">
              <label htmlFor="auth-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Type
              </label>
              <select
                id="auth-type"
                name="type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                <option value="Municipal">Municipal</option>
                <option value="Development Authority">Development Authority</option>
                <option value="Smart City">Smart City</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="auth-city" className="block text-xs font-semibold text-slate-700 mb-1">
                City
              </label>
              <input
                id="auth-city"
                name="city"
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="civic-field">
              <label htmlFor="auth-state" className="block text-xs font-semibold text-slate-700 mb-1">
                State
              </label>
              <input
                id="auth-state"
                name="state"
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="civic-field">
            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Contact email
            </label>
            <input
              id="auth-email"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="control@authority.gov"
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
              {saving ? 'Adding...' : 'Add authority'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
