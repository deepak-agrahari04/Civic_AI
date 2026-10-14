import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import AICallout from '../../components/AICallout';
import LeafletMap from '../../components/LeafletMap';
import Timeline from '../../components/Timeline';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  UserCheck,
  Upload,
  Sparkles,
  AlertTriangle,
  MapPin,
  Calendar,
  Send,
  MessageSquare,
  Shield,
  Loader2,
  ExternalLink,
} from 'lucide-react';

export default function AuthorityComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Action states
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [statusNotes, setStatusNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Resolution upload state
  const [resolutionPhotoUrl, setResolutionPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80'
  );
  const [resolutionNotes, setResolutionNotes] = useState(
    'Pothole excavated, cold-mix asphalt laid and compacted using vibratory roller. Surface restored to standard grade.'
  );
  const [aiAdvisoryResult, setAiAdvisoryResult] = useState(null);
  const [isVerifyingAI, setIsVerifyingAI] = useState(false);

  useEffect(() => {
    fetchComplaint();
    fetchOfficers();
  }, [id]);

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data.data);
      setHistory(res.data.history || []);
    } catch (err) {
      setError('Failed to load complaint data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOfficers = async () => {
    try {
      const res = await api.get('/admin/officers');
      setOfficers(res.data.data || []);
    } catch (err) {}
  };

  const handleUpdateStatus = async (targetStatus, notes) => {
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/status`, {
        status: targetStatus,
        notes: notes || `Status updated to ${targetStatus} by authority officer`,
      });
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignOfficer = async (e) => {
    e.preventDefault();
    if (!selectedOfficerId) return;
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/assign`, {
        officerId: selectedOfficerId,
        notes: 'Assigned via Authority Operations Workbench',
      });
      setAssignModalOpen(false);
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRunAIVerification = async () => {
    setIsVerifyingAI(true);
    try {
      const beforeImages = complaint.evidence?.map((e) => e.url) || [];
      const res = await api.post('/ai/verify-resolution', {
        beforeImages,
        afterImages: [resolutionPhotoUrl],
        notes: resolutionNotes,
        category: complaint.category,
      });
      setAiAdvisoryResult(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsVerifyingAI(false);
    }
  };

  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/resolve`, {
        notes: resolutionNotes,
        images: [resolutionPhotoUrl],
      });
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit resolution');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-slate-400">Loading workbench...</div>;
  }

  if (error || !complaint) {
    return (
      <div className="p-8 sm:p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <h4 className="font-bold text-slate-800">Complaint Not Found</h4>
        <Link to="/authority/complaints" className="text-xs text-civic-600 font-bold hover:underline">
          &larr; Return to Triage Queue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/authority/complaints"
            className="text-xs font-bold text-slate-500 hover:text-civic-700 inline-flex items-center gap-1.5 py-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Triage Queue
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{complaint.complaintId}</h1>
            <StatusBadge status={complaint.status} />
            <SeverityBadge severity={complaint.severity} />
          </div>
        </div>

        {/* Quick Lifecycle Action Triggers */}
        <div className="flex flex-wrap items-center gap-2 pt-1 sm:pt-0">
          {complaint.status === 'SUBMITTED' && (
            <button
              onClick={() => handleUpdateStatus('ACCEPTED', 'Complaint accepted by department officer')}
              disabled={actionLoading}
              className="flex-1 sm:flex-none px-3.5 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accept Complaint</span>
            </button>
          )}

          {['SUBMITTED', 'ACCEPTED', 'ASSIGNED'].includes(complaint.status) && (
            <button
              onClick={() => setAssignModalOpen(true)}
              className="flex-1 sm:flex-none px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{complaint.officerId ? 'Reassign' : 'Assign Officer'}</span>
            </button>
          )}

          {['ACCEPTED', 'ASSIGNED', 'REOPENED'].includes(complaint.status) && (
            <button
              onClick={() => handleUpdateStatus('IN_PROGRESS', 'Field crew deployed on-site')}
              disabled={actionLoading}
              className="flex-1 sm:flex-none px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Work</span>
            </button>
          )}

          {complaint.status !== 'ESCALATION_REQUIRED' && (
            <button
              onClick={() => handleUpdateStatus('ESCALATION_REQUIRED', 'Escalated by zonal supervisor')}
              disabled={actionLoading}
              className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors active-press"
            >
              Flag Escalation
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <Timeline currentStatus={complaint.status} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6">
          {/* Issue Details */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">{complaint.title}</h3>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>

            {complaint.evidence && complaint.evidence.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 block mb-2">Citizen Uploaded Evidence:</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {complaint.evidence.map((ev, i) => (
                    <div key={i} className="h-28 sm:h-32 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img src={ev.url} alt="Evidence" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Analysis Component */}
          <AICallout analysis={complaint.aiAnalysis} />

          {/* SECTION: Upload Resolution Proof */}
          {['IN_PROGRESS', 'REOPENED', 'ACCEPTED', 'ASSIGNED'].includes(complaint.status) && (
            <div className="bg-gradient-to-br from-emerald-50/70 via-sky-50/40 to-white p-4 sm:p-6 rounded-2xl border-2 border-emerald-300 shadow-xs space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-600 text-white rounded-xl">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Resolution Proof Submission
                    </h3>
                    <p className="text-xs text-slate-500">
                      Upload after-repair photographic proof. AI advisory will compare with original evidence.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmitResolution} className="space-y-3.5 sm:space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    After-Repair Evidence Image URL
                  </label>
                  <input
                    type="text"
                    required
                    value={resolutionPhotoUrl}
                    onChange={(e) => setResolutionPhotoUrl(e.target.value)}
                    placeholder="https://... after-repair photo"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                  {resolutionPhotoUrl && (
                    <div className="mt-2 h-32 sm:h-36 w-48 sm:w-56 rounded-xl overflow-hidden border border-slate-200">
                      <img src={resolutionPhotoUrl} alt="After Repair" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Technical Remediation Notes
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Describe specific work performed..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                {/* AI Advisory Verification Button */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRunAIVerification}
                    disabled={isVerifyingAI}
                    className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-slate-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>{isVerifyingAI ? 'Analyzing...' : 'Run AI Pre-Verification Check'}</span>
                  </button>
                </div>

                {/* AI Verification Output Banner */}
                {aiAdvisoryResult && (
                  <div className="p-3.5 sm:p-4 bg-white rounded-xl border border-indigo-200 text-xs space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        AI Advisory Verdict:
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                        {aiAdvisoryResult.advisoryStatus} ({aiAdvisoryResult.confidence}%)
                      </span>
                    </div>
                    <p className="text-slate-600 italic leading-relaxed">
                      "{aiAdvisoryResult.analysisNotes}"
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t border-emerald-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 active-press"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>Submit & Prompt Citizen Verification</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Audit History Log */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Departmental Audit Log
            </h4>
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2.5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                  <div className="space-y-0.5 flex-1">
                    <div className="font-bold text-slate-800">{h.action}</div>
                    <div className="text-slate-600">{h.notes}</div>
                    <div className="text-[10px] text-slate-400">
                      By: {h.performedBy?.name} • {new Date(h.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-4 sm:space-y-6">
          {/* Metadata Card */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4 text-xs">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Case Summary</h4>

            <div className="space-y-2">
              <div>
                <span className="text-slate-400 block text-[11px]">Reporting Citizen:</span>
                <span className="font-bold text-slate-800">{complaint.citizenId?.name}</span>
                <span className="text-slate-500 block text-[11px]">{complaint.citizenId?.phone}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Department:</span>
                <span className="font-bold text-slate-800">
                  {complaint.departmentId?.name || 'Public Works Department'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Assigned Officer:</span>
                <span className="font-bold text-civic-700">
                  {complaint.officerId
                    ? `${complaint.officerId.name} (${complaint.officerId.badgeId || 'Badge 104'})`
                    : 'Unassigned'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Reported At:</span>
                <span className="font-medium text-slate-700">
                  {new Date(complaint.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Location Map */}
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <MapPin className="w-4 h-4 text-civic-600" />
              <span>Location Coordinates</span>
            </div>
            <p className="text-[11px] text-slate-500 line-clamp-1">
              {complaint.location?.landmark || complaint.location?.address}
            </p>
            <div className="rounded-xl overflow-hidden border border-slate-200 h-48 sm:h-56">
              <LeafletMap
                center={[complaint.location?.latitude || 28.6139, complaint.location?.longitude || 77.2090]}
                zoom={14}
                selectedPosition={[complaint.location?.latitude || 28.6139, complaint.location?.longitude || 77.2090]}
                height="100%"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Assign Officer Modal (Bottom sheet on mobile) */}
      {assignModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Assign Field Officer</h3>
            <p className="text-xs text-slate-600">
              Select an officer to inspect and perform remediation on this complaint.
            </p>

            <form onSubmit={handleAssignOfficer} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Choose Officer
                </label>
                <select
                  required
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 bg-white"
                >
                  <option value="">Select from active roster...</option>
                  {officers.map((off) => (
                    <option key={off._id} value={off._id}>
                      {off.name} ({off.designation || 'Field Officer'}) - {off.department?.code || 'GMMC'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 pb-safe">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !selectedOfficerId}
                  className="px-5 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  {actionLoading ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
