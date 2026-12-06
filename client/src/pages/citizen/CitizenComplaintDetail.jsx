import ComplaintVoiceNote from '../../components/ComplaintVoiceNote';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import Timeline from '../../components/Timeline';
import ModalDialog from '../../components/ModalDialog';
import LeafletMap from '../../components/LeafletMap';
import { formatRelativeAge } from '../../utils/dateUtils';
import { AlertTriangle, CheckCircle2, Star } from 'lucide-react';

export default function CitizenComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [reopenModalOpen, setReopenModalOpen] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data.data);
      setHistory(res.data.history || []);
    } catch {
      setError('Unable to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsProcessing(true);
    try {
      await api.post(`/complaints/${id}/comment`, { message: commentText });
      setCommentText('');
      setCommentModalOpen(false);
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not add comment.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyResolution = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      await api.post(`/complaints/${id}/verify`, {
        rating,
        comments: feedbackComments || 'Confirmed resolved.',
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
        reason: reopenReason || 'Issue not resolved.',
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
    return (
      <div className="p-10 text-center text-xs text-slate-400">Loading complaint details...</div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="p-6 text-center space-y-3 bg-white rounded-2xl border border-slate-200 m-4">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <h2 className="font-bold text-slate-800 text-sm">Complaint not found</h2>
        <Link to="/citizen/complaints" className="text-xs font-bold text-civic-700 hover:underline">
          Back to My cases
        </Link>
      </div>
    );
  }

  // Pick latest officer comment or latest non-submission note
  const officerComments = history.filter(
    (h) => h.performedBy?.role === 'officer' || h.performedBy?.role === 'admin' || h.action === 'INFO_REQUESTED'
  );
  const latestNote = officerComments[officerComments.length - 1] || history[history.length - 1];
  const needsVerification = ['CITIZEN_VERIFICATION', 'RESOLVED'].includes(complaint.status);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title={complaint.category || complaint.title}
        subtitle={`${complaint.complaintId} · ${complaint.severity}`}
        variant="civic"
        backTo="/citizen/complaints"
        backLabel="My cases"
      />

      <div className="px-4 sm:px-0 space-y-3 max-w-2xl">
        {/* Citizen Verification Banner */}
        {needsVerification && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <CheckCircle2 className="w-4 h-4 text-civic-700 flex-shrink-0" />
              <span>Repair completed — please verify or reopen</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setVerifyModalOpen(true)}
                className="flex-1 py-2.5 bg-civic-700 hover:bg-civic-800 text-white font-bold text-xs rounded-xl"
              >
                Confirm & close
              </button>
              <button
                type="button"
                onClick={() => setReopenModalOpen(true)}
                className="flex-1 py-2.5 bg-white text-rose-700 border border-rose-300 font-bold text-xs rounded-xl"
              >
                Reopen
              </button>
            </div>
          </div>
        )}

        {/* Vertical 8-Stage Timeline Card */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">Timeline</h2>
          <Timeline currentStatus={complaint.status} />
        </section>

        {/* Officer comment Card */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Officer comment</div>
          <div className="text-sm font-semibold text-slate-900">
            {latestNote?.notes || complaint.resolutionEvidence?.notes || 'Awaiting officer inspection'}
          </div>
          <div className="text-xs text-slate-500">
            {complaint.departmentId?.name || 'Roads department'} ·{' '}
            {latestNote?.createdAt ? formatRelativeAge(latestNote.createdAt) : 'Today'}
          </div>
        </section>

        {/* Actions matching Screen 13 */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setCommentModalOpen(true)}
            className="w-full py-3.5 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
          >
            Add a comment
          </button>
          <button
            type="button"
            onClick={() => setEvidenceModalOpen(true)}
            className="w-full py-3 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
          >
            View evidence
          </button>
        </div>
      </div>

      {/* Add Comment Dialog */}
      <ModalDialog
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        title="Add a comment"
        subtitle={`Complaint ${complaint.complaintId}`}
      >
        <form onSubmit={handleAddComment} className="space-y-3">
          <div className="civic-field">
            <label htmlFor="citizen-comment" className="block text-xs font-bold text-slate-700 mb-1">
              Comment
            </label>
            <textarea
              id="citizen-comment"
              rows="3"
              required
              autoFocus
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write an update or question for the assigned officer"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCommentModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-700 border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-bold text-white bg-civic-700 hover:bg-civic-800 rounded-xl"
            >
              {isProcessing ? 'Posting...' : 'Post comment'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* View Evidence & History Dialog */}
      <ModalDialog
        open={evidenceModalOpen}
        onClose={() => setEvidenceModalOpen(false)}
        title="Evidence & details"
        subtitle={complaint.title}
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 text-xs">
          <p className="text-slate-700 leading-relaxed">{complaint.description}</p>

        {complaint.voiceRecording?.mimeType && <ComplaintVoiceNote complaintId={complaint._id} />}
          {complaint.evidence?.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-900">Before repair (Citizen evidence)</div>
              <div className="grid grid-cols-2 gap-2">
                {complaint.evidence.map((ev, idx) => (
                  <img
                    key={idx}
                    src={ev.url}
                    alt="Citizen evidence"
                    className="w-full h-32 object-cover rounded-xl border border-slate-200"
                  />
                ))}
              </div>
            </div>
          )}

          {complaint.resolutionEvidence?.images?.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-emerald-800">After repair (Officer proof)</div>
              <div className="grid grid-cols-2 gap-2">
                {complaint.resolutionEvidence.images.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt="Resolution evidence"
                    className="w-full h-32 object-cover rounded-xl border-2 border-emerald-200"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="h-44 rounded-xl overflow-hidden border border-slate-200">
            <LeafletMap
              center={[complaint.location?.latitude || 28.4744, complaint.location?.longitude || 77.504]}
              zoom={14}
              selectedPosition={[complaint.location?.latitude || 28.4744, complaint.location?.longitude || 77.504]}
              height="100%"
            />
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="font-bold text-slate-900">Activity log</div>
            {history.map((h, i) => (
              <div key={i} className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="font-bold text-slate-800">{h.action}</div>
                <div className="text-slate-600">{h.notes}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {h.performedBy?.name || 'System'} · {new Date(h.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </ModalDialog>

      {/* Verify & Close Dialog */}
      <ModalDialog
        open={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Verify repair & close"
        subtitle="Rate the repair work and close this complaint"
      >
        <form onSubmit={handleVerifyResolution} className="space-y-3.5">
          <div>
            <div className="text-xs font-bold text-slate-700 mb-1.5">Rating</div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                  aria-label={`${star} stars`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-700 ml-1">{rating}/5</span>
            </div>
          </div>

          <div className="civic-field">
            <label htmlFor="verify-feedback" className="block text-xs font-bold text-slate-700 mb-1">
              Feedback (optional)
            </label>
            <textarea
              id="verify-feedback"
              rows="2"
              value={feedbackComments}
              onChange={(e) => setFeedbackComments(e.target.value)}
              placeholder="Share feedback about the repair"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVerifyModalOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-bold text-white bg-civic-700 hover:bg-civic-800 rounded-xl"
            >
              {isProcessing ? 'Closing...' : 'Confirm & close'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Reopen Dialog */}
      <ModalDialog
        open={reopenModalOpen}
        onClose={() => setReopenModalOpen(false)}
        title="Reopen complaint"
        subtitle="Tell us what still needs attention"
      >
        <form onSubmit={handleReopen} className="space-y-3.5">
          <div className="civic-field">
            <label htmlFor="reopen-reason" className="block text-xs font-bold text-slate-700 mb-1">
              Reason
            </label>
            <textarea
              id="reopen-reason"
              rows="3"
              required
              autoFocus
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Explain why the issue is not resolved"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReopenModalOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
            >
              {isProcessing ? 'Reopening...' : 'Reopen'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
