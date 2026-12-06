import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import SeverityBadge from '../../components/SeverityBadge';
import { Plus, SlidersHorizontal } from 'lucide-react';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [addForm, setAddForm] = useState({
    name: '',
    departmentCode: 'ROADS',
    defaultSeverity: 'MEDIUM',
    slaHours: 48,
    description: '',
  });

  const [editForm, setEditForm] = useState({
    categoryId: '',
    departmentCode: 'ROADS',
    defaultSeverity: 'MEDIUM',
    slaHours: 48,
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/admin/categories'), api.get('/admin/departments')])
      .then(([catRes, deptRes]) => {
        const cats = catRes.data.data || [];
        const depts = deptRes.data.data || [];
        setCategories(cats);
        setDepartments(depts);
        if (cats.length > 0 && !editForm.categoryId) {
          setEditForm({
            categoryId: cats[0]._id,
            departmentCode: cats[0].departmentCode || 'ROADS',
            defaultSeverity: cats[0].defaultSeverity || 'MEDIUM',
            slaHours: cats[0].slaHours || 48,
          });
        }
      })
      .catch((err) => console.error('Failed to load categories:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const deptNameByCode = {};
  departments.forEach((d) => {
    deptNameByCode[d.code] = d.name;
  });

  const openEditForCategory = (cat) => {
    setFormError('');
    setEditForm({
      categoryId: cat._id,
      departmentCode: cat.departmentCode || 'ROADS',
      defaultSeverity: cat.defaultSeverity || 'MEDIUM',
      slaHours: cat.slaHours || 48,
    });
    setEditOpen(true);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api.post('/admin/categories', {
        name: addForm.name.trim(),
        departmentCode: addForm.departmentCode.trim().toUpperCase(),
        defaultSeverity: addForm.defaultSeverity,
        slaHours: Number(addForm.slaHours) || 48,
        description: addForm.description.trim() || undefined,
      });
      setAddOpen(false);
      setAddForm({
        name: '',
        departmentCode: departments[0]?.code || 'ROADS',
        defaultSeverity: 'MEDIUM',
        slaHours: 48,
        description: '',
      });
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not add category.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditRouting = async (e) => {
    e.preventDefault();
    if (!editForm.categoryId) return;
    setFormError('');
    setSaving(true);
    try {
      await api.patch(`/admin/categories/${editForm.categoryId}`, {
        departmentCode: editForm.departmentCode,
        defaultSeverity: editForm.defaultSeverity,
        slaHours: Number(editForm.slaHours) || 48,
      });
      setEditOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not update routing rule.');
    } finally {
      setSaving(false);
    }
  };

  const departmentCodeOptions =
    departments.length > 0
      ? departments.map((d) => ({ code: d.code, name: d.name }))
      : [
          { code: 'ROADS', name: 'Roads & Highways' },
          { code: 'WATER', name: 'Water Supply' },
          { code: 'SANITATION', name: 'Sanitation & Solid Waste' },
          { code: 'POWER', name: 'Electrical & Streetlights' },
          { code: 'DRAINAGE', name: 'Stormwater & Drainage' },
          { code: 'PARKS', name: 'Parks & Horticulture' },
        ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · ADMIN"
        title="Categories"
        subtitle="Mapped to departments"
        variant="admin"
      />

      <div className="px-4 sm:px-0 space-y-3">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-400">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No categories mapped yet.
          </div>
        ) : (
          <div className="space-y-2">
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => openEditForCategory(cat)}
                className="w-full text-left bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{cat.name}</div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {deptNameByCode[cat.departmentCode] || cat.departmentCode} · {cat.slaHours || 48}h SLA
                  </div>
                </div>
                <SeverityBadge severity={cat.defaultSeverity || 'MEDIUM'} />
              </button>
            ))}
          </div>
        )}

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setAddOpen(true);
            }}
            className="w-full py-3 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add category</span>
          </button>

          <button
            type="button"
            disabled={categories.length === 0}
            onClick={() => {
              setFormError('');
              if (categories[0]) openEditForCategory(categories[0]);
            }}
            className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Edit routing rules</span>
          </button>
        </div>
      </div>

      {/* Add Category Modal */}
      <ModalDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add category"
        subtitle="Map a new civic problem category to a department"
      >
        <form onSubmit={handleAddCategory} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="cat-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Category name
            </label>
            <input
              id="cat-name"
              name="name"
              type="text"
              required
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="e.g. Damaged Footpath"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            />
            <p className="error-msg">Category name is required.</p>
          </div>

          <div className="civic-field">
            <label htmlFor="cat-dept" className="block text-xs font-semibold text-slate-700 mb-1">
              Target department
            </label>
            <select
              id="cat-dept"
              name="departmentCode"
              value={addForm.departmentCode}
              onChange={(e) => setAddForm({ ...addForm, departmentCode: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              {departmentCodeOptions.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="cat-sev" className="block text-xs font-semibold text-slate-700 mb-1">
                Default severity
              </label>
              <select
                id="cat-sev"
                name="defaultSeverity"
                value={addForm.defaultSeverity}
                onChange={(e) => setAddForm({ ...addForm, defaultSeverity: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div className="civic-field">
              <label htmlFor="cat-sla" className="block text-xs font-semibold text-slate-700 mb-1">
                SLA (hours)
              </label>
              <input
                id="cat-sla"
                name="slaHours"
                type="number"
                min={1}
                max={720}
                required
                value={addForm.slaHours}
                onChange={(e) => setAddForm({ ...addForm, slaHours: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-xs font-bold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Add category'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Edit Routing Rules Modal */}
      <ModalDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit routing rules"
        subtitle="Update department target, default severity, or SLA"
      >
        <form onSubmit={handleEditRouting} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <div className="civic-field">
            <label htmlFor="edit-cat-select" className="block text-xs font-semibold text-slate-700 mb-1">
              Category
            </label>
            <select
              id="edit-cat-select"
              name="categoryId"
              value={editForm.categoryId}
              onChange={(e) => {
                const selected = categories.find((c) => c._id === e.target.value);
                if (selected) {
                  setEditForm({
                    categoryId: selected._id,
                    departmentCode: selected.departmentCode || 'ROADS',
                    defaultSeverity: selected.defaultSeverity || 'MEDIUM',
                    slaHours: selected.slaHours || 48,
                  });
                }
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="civic-field">
            <label htmlFor="edit-cat-dept" className="block text-xs font-semibold text-slate-700 mb-1">
              Route to department
            </label>
            <select
              id="edit-cat-dept"
              name="departmentCode"
              value={editForm.departmentCode}
              onChange={(e) => setEditForm({ ...editForm, departmentCode: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              {departmentCodeOptions.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="civic-field">
              <label htmlFor="edit-cat-sev" className="block text-xs font-semibold text-slate-700 mb-1">
                Default severity
              </label>
              <select
                id="edit-cat-sev"
                name="defaultSeverity"
                value={editForm.defaultSeverity}
                onChange={(e) => setEditForm({ ...editForm, defaultSeverity: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div className="civic-field">
              <label htmlFor="edit-cat-sla" className="block text-xs font-semibold text-slate-700 mb-1">
                SLA (hours)
              </label>
              <input
                id="edit-cat-sla"
                name="slaHours"
                type="number"
                min={1}
                max={720}
                required
                value={editForm.slaHours}
                onChange={(e) => setEditForm({ ...editForm, slaHours: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-admin-700 hover:bg-admin-800 text-white text-xs font-bold disabled:opacity-60"
            >
              {saving ? 'Updating...' : 'Save rule'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
