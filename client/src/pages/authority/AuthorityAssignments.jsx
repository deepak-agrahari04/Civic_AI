import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import SeverityBadge from '../../components/SeverityBadge';
import ModalDialog from '../../components/ModalDialog';

export default function AuthorityAssignments() {
  const [officers, setOfficers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalMode, setModalMode] = useState(null); // 'assign' | 'reassign' | null
  const [selectedComplaintId, setSelectedComplaintId] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [offRes, compRes] = await Promise.all([
        api.get('/admin/officers'),
        api.get('/complaints', { params: { limit: 100 } }),
      ]);
      setOfficers(offRes.data.data || []);
      setComplaints(compRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openComplaints = complaints.filter((c) => !['CLOSED', 'RESOLVED'].includes(c.status));
  const unassigned = openComplaints.filter((c) => !c.officerId);
  const maxWorkload = Math.max(1, ...officers.map((o) => o.openCasesCount || 0));

  const openAssignDialog = (mode, preselectedComplaintId = '') => {
    const defaultComplaint =
      preselectedComplaintId ||
      (mode === 'assign' ? unassigned[0]?._id : openComplaints[0]?._id) ||
      '';
    setSelectedComplaintId(defaultComplaint);
    setSelectedOfficerId(officers[0]?._id || '');
    setModalMode(mode);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaintId || !selectedOfficerId) return;
    setSubmitting(true);
    try {
      await api.post(`/complaints/${selectedComplaintId}/assign`, {
        officerId: selectedOfficerId,
        notes: modalMode === 'reassign' ? 'Case reassigned by supervisor' : 'Assigned via Team Workload',
      });
      setModalMode(null);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title="Assignments"
        subtitle="Team workload"
        variant="authority"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-2xl">
        {/* Open cases workload bars */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Open cases</h2>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
            {loading ? (
              <div className="text-xs text-slate-400">Loading team workload...</div>
            ) : officers.length === 0 ? (
              <div className="text-xs text-slate-500">No active officers found.</div>
            ) : (
              officers.map((off) => {
                const count = off.openCasesCount || 0;
                const widthPct = Math.max(8, Math.round((count / maxWorkload) * 100));
                return (
                  <div key={off._id} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <div className="col-span-4 font-medium text-slate-700 truncate">{off.name}</div>
                    <div className="col-span-6 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-authority-700 h-full rounded-full transition-all"
                        style={{ width: `${count === 0 ? 0 : widthPct}%` }}
                      />
                    </div>
                    <div className="col-span-2 text-right font-bold text-slate-900">{count}</div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Unassigned */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Unassigned</h2>
          {unassigned.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-xs text-slate-500">
              No unassigned complaints right now.
            </div>
          ) : (
            <div className="space-y-2">
              {unassigned.slice(0, 5).map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => openAssignDialog('assign', item._id)}
                  className="w-full text-left bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-authority-200"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">{item.title}</div>
                    <div className="text-xs text-slate-500">{item.complaintId}</div>
                  </div>
                  <SeverityBadge severity={item.severity} />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Action buttons matching Screen 22 */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={unassigned.length === 0 && openComplaints.length === 0}
            onClick={() => openAssignDialog('assign')}
            className="w-full py-3.5 bg-authority-700 hover:bg-authority-800 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-colors active-press"
          >
            Assign officer
          </button>

          <button
            type="button"
            disabled={openComplaints.length === 0}
            onClick={() => openAssignDialog('reassign')}
            className="w-full py-3 bg-white hover:bg-slate-50 disabled:opacity-50 text-authority-700 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
          >
            Reassign case
          </button>
        </div>
      </div>

      {/* Assign / Reassign Modal */}
      <ModalDialog
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        title={modalMode === 'reassign' ? 'Reassign case' : 'Assign officer'}
        subtitle="Select complaint and destination officer"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="assign-case" className="block text-xs font-bold text-slate-700 mb-1">
              Complaint
            </label>
            <select
              id="assign-case"
              required
              value={selectedComplaintId}
              onChange={(e) => setSelectedComplaintId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
            >
              {(modalMode === 'assign' && unassigned.length > 0 ? unassigned : openComplaints).map((c) => (
                <option key={c._id} value={c._id}>
                  {c.complaintId} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="assign-officer" className="block text-xs font-bold text-slate-700 mb-1">
              Officer
            </label>
            <select
              id="assign-officer"
              required
              value={selectedOfficerId}
              onChange={(e) => setSelectedOfficerId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
            >
              {officers.map((off) => (
                <option key={off._id} value={off._id}>
                  {off.name} ({off.department?.code || 'DEPT'} · {off.openCasesCount || 0} open)
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-authority-700 rounded-xl"
            >
              {submitting ? 'Saving...' : 'Confirm'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
