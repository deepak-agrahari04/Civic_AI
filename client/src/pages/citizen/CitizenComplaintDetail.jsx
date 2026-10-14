import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import Timeline from '../../components/Timeline';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import AICallout from '../../components/AICallout';
import LeafletMap from '../../components/LeafletMap';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  MapPin,
  Calendar,
  User,
  Shield,
  Star,
  MessageSquare,
  Clock,
} from 'lucide-react';

export default function CitizenComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Verification & Reopen Modals
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data.data);
      setHistory(res.data.history || []);
    } catch (err) {
      setError('Unable to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResolution = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      await api.post(`/complaints/${id}/verify`, {
        rating,
        comments: feedbackComments || 'Citizen verified and accepted on-ground repair work.',
      });
      setVerifyModalOpen(false);
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to verify resolution');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      await api.post(`/complaints/${id}/reopen`, {
        reason: reopenReason || 'Issue persists or remediation incomplete.',
      });
      setReopenModalOpen(false);
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reopen complaint');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-slate-400">Loading complaint details...</div>;
  }

  if (error || !complaint) {
    return (
      <div className="p-8 sm:p-12 text-center space-y-3 bg-white rounded-2xl border border-slate-200">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="font-bold text-slate-800">Complaint Not Found</h3>
        <p className="text-xs text-slate-500">{error || 'This record does not exist or you do not have permission to view it.'}</p>
        <Link to="/citizen/complaints" className="inline-block text-xs font-bold text-civic-600 hover:underline">
          &larr; Back to My Complaints
        </Link>
      </div>
    );
  }

  const isPendingCitizenVerification = complaint.status === 'CITIZEN_VERIFICATION';
  const hasResolutionEvidence = complaint.resolutionEvidence && (complaint.resolutionEvidence.images?.length > 0 || complaint.resolutionEvidence.notes);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto">
      {/* Top App Bar Header with Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/citizen/complaints"
            className="text-xs font-bold text-slate-500 hover:text-civic-700 inline-flex items-center gap-1.5 py-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Complaints
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {complaint.complaintId}
            </h1>
            <StatusBadge status={complaint.status} />
            <SeverityBadge severity={complaint.severity} />
          </div>
        </div>

        {/* Verification Action Buttons */}
        {isPendingCitizenVerification && (
          <div className="flex items-center gap-2 pt-1 sm:pt-0">
            <button
              onClick={() => setVerifyModalOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify & Close</span>
            </button>

            <button
              onClick={() => setReopenModalOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reopen</span>
            </button>
          </div>
        )}
      </div>

      {/* Visual Lifecycle Timeline */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
          Closed-Loop Progress Status
        </h4>
        <Timeline currentStatus={complaint.status} />
      </div>

      {/* Awaiting Citizen Verification Banner */}
      {isPendingCitizenVerification && (
        <div className="bg-teal-50 border-2 border-teal-300 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-teal-900 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0" />
            <span>Remediation Work Finished - Your Confirmation Is Required</span>
          </div>
          <p className="text-xs text-teal-800 leading-relaxed">
            The assigned municipal engineer has submitted after-repair proof. Under CivicAI's citizen-controlled governance policy, this complaint will only be closed once you inspect the results.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              onClick={() => setVerifyModalOpen(true)}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors text-center"
            >
              Confirm Satisfactory & Rate (Close)
            </button>
            <button
              onClick={() => setReopenModalOpen(true)}
              className="px-4 py-2.5 bg-white text-rose-700 border border-rose-300 hover:bg-rose-50 font-bold text-xs rounded-xl transition-colors text-center"
            >
              Issue Not Fixed (Reopen)
            </button>
          </div>
        </div>
      )}

      {/* Grid: Details & Resolution Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column (8 cols): Problem info, photos, AI copilot */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">{complaint.title}</h3>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>

            {/* Evidence media */}
            {complaint.evidence && complaint.evidence.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 block mb-2">Original Evidence:</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {complaint.evidence.map((ev, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                      {ev.type === 'video' ? (
                        <video src={ev.url} controls className="w-full h-28 sm:h-32 object-cover" />
                      ) : (
                        <img src={ev.url} alt="Evidence" className="w-full h-28 sm:h-32 object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resolution Evidence Box */}
          {hasResolutionEvidence && (
            <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-emerald-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-600 text-white rounded-lg">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Officer Resolution Evidence</h4>
                    <p className="text-[11px] text-slate-500">Submitted by field maintenance unit</p>
                  </div>
                </div>

                {complaint.resolutionEvidence?.aiVerification?.advisoryStatus && (
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200">
                    AI: {complaint.resolutionEvidence.aiVerification.advisoryStatus}
                  </span>
                )}
              </div>

              {complaint.resolutionEvidence.notes && (
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 italic">
                  "{complaint.resolutionEvidence.notes}"
                </p>
              )}

              {/* Before vs After Visual Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-2">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Before (Citizen Report)</span>
                  <div className="h-36 sm:h-40 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={
                        complaint.evidence?.[0]?.url ||
                        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=400&q=80'
                      }
                      alt="Before"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-emerald-700 uppercase">After (Remediation Done)</span>
                  <div className="h-36 sm:h-40 rounded-xl overflow-hidden border-2 border-emerald-300 bg-slate-100">
                    <img
                      src={
                        complaint.resolutionEvidence.images?.[0] ||
                        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80'
                      }
                      alt="After Repair"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Analysis Card */}
          <AICallout analysis={complaint.aiAnalysis} />

          {/* Audit History / Activity Stream */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Chronological Audit Trail
            </h4>
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2.5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-civic-500 mt-1.5 flex-shrink-0" />
                  <div className="space-y-0.5 flex-1">
                    <div className="font-bold text-slate-800">{h.action}</div>
                    <div className="text-slate-600">{h.notes}</div>
                    <div className="text-[10px] text-slate-400">
                      By: {h.performedBy?.name || 'System'} • {new Date(h.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Meta details & Map */}
        <div className="lg:col-span-4 space-y-4 sm:space-y-6">
          {/* Metadata Card */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 sm:space-y-4 text-xs">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Administrative Info</h4>

            <div className="space-y-2">
              <div>
                <span className="text-slate-400 block text-[11px]">Category:</span>
                <span className="font-bold text-slate-800">{complaint.category}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Department:</span>
                <span className="font-bold text-slate-800">
                  {complaint.departmentId?.name || 'Public Works Department'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Assigned Officer:</span>
                <span className="font-bold text-slate-800">
                  {complaint.officerId ? `${complaint.officerId.name} (${complaint.officerId.designation || 'Officer'})` : 'Pending Allocation'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Date Submitted:</span>
                <span className="font-medium text-slate-700">
                  {new Date(complaint.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Incident Location Map */}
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

      {/* Verify & Close Modal */}
      {verifyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Verify Resolution & Close Ticket</h3>
            <p className="text-xs text-slate-600">
              Confirm that the municipal remediation work is satisfactory.
            </p>

            <form onSubmit={handleVerifyResolution} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  How satisfied are you with this repair?
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 active-press transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">{rating}/5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Citizen Comments / Feedback
                </label>
                <textarea
                  rows="3"
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  placeholder="e.g. Promptly cleaned up and asphalt is smooth. Great job!"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 pb-safe">
                <button
                  type="button"
                  onClick={() => setVerifyModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  {isProcessing ? 'Confirming...' : 'Accept & Close Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reopen Modal */}
      {reopenModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-rose-900">Reopen Complaint Ticket</h3>
            <p className="text-xs text-slate-600">
              State why the remediation was incomplete or why this problem requires secondary municipal intervention.
            </p>

            <form onSubmit={handleReopen} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Reopening
                </label>
                <textarea
                  rows="3"
                  required
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  placeholder="e.g. The pothole was only filled with loose stones which dispersed immediately, creating an active gravel hazard..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 pb-safe">
                <button
                  type="button"
                  onClick={() => setReopenModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  {isProcessing ? 'Submitting...' : 'Reopen Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
