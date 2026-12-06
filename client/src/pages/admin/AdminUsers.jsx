import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import { Search, Plus } from 'lucide-react';

const ROLE_LABELS = {
  citizen: 'Citizen',
  officer: 'Officer',
  admin: 'Admin',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [togglingId, setTogglingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen',
    phone: '',
    city: 'Greater Noida',
  });

  const fetchUsers = () => {
    setLoading(true);
    api
      .get('/admin/users')
      .then((res) => setUsers(res.data.data || []))
      .catch((err) => console.error('Failed to load users:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleStatus = async (userItem) => {
    setTogglingId(userItem._id);
    try {
      const nextActive = userItem.isActive === false;
      const res = await api.patch(`/admin/users/${userItem._id}/status`, {
        isActive: nextActive,
      });
      if (res.data?.data) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userItem._id ? { ...u, isActive: res.data.data.isActive } : u))
        );
      }
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password || undefined,
        role: form.role,
        phone: form.phone.trim(),
        city: form.city.trim() || 'Greater Noida',
      });
      setModalOpen(false);
      setForm({
        name: '',
        email: '',
        password: '',
        role: 'citizen',
        phone: '',
        city: 'Greater Noida',
      });
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not create user account.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    if (!matchesRole) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.city?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Users"
        subtitle={`${users.length} accounts`}
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="admin-user-search" className="visually-hidden">
            Search users by name or email
          </label>
          <input
            id="admin-user-search"
            name="search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Name or email"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-admin-700"
          />
        </div>

        {/* Role filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'citizen', label: 'Citizens' },
            { id: 'officer', label: 'Officers' },
            { id: 'admin', label: 'Admins' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors ${
                roleFilter === tab.id
                  ? 'bg-admin-700 text-white border-admin-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Account cards */}
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading accounts...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No matching accounts found.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => {
              const isActive = item.isActive !== false;
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{item.name}</div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {ROLE_LABELS[item.role] || item.role} · {item.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={togglingId === item._id}
                    onClick={() => toggleStatus(item)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {isActive ? 'Active' : 'Blocked'}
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
          <span>Add user</span>
        </button>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add user"
        subtitle="Create a new CivicAI account"
      >
        <form onSubmit={handleCreateUser} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="new-user-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="new-user-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ananya Verma"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Full name is required.</p>
          </div>

          <div className="civic-field">
            <label htmlFor="new-user-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Email address
            </label>
            <input
              id="new-user-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@civicai.org"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Enter a valid email address.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="new-user-role" className="block text-xs font-semibold text-slate-700 mb-1">
                Role
              </label>
              <select
                id="new-user-role"
                name="role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                <option value="citizen">Citizen</option>
                <option value="officer">Officer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="civic-field">
              <label htmlFor="new-user-city" className="block text-xs font-semibold text-slate-700 mb-1">
                City
              </label>
              <input
                id="new-user-city"
                name="city"
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="civic-field">
            <label htmlFor="new-user-phone" className="block text-xs font-semibold text-slate-700 mb-1">
              Phone (optional)
            </label>
            <input
              id="new-user-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98110 00000"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="new-user-password" className="block text-xs font-semibold text-slate-700 mb-1">
              Temporary password
            </label>
            <input
              id="new-user-password"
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
            <p className="error-msg">Password must be at least 6 characters.</p>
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
              {saving ? 'Creating...' : 'Create user'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
