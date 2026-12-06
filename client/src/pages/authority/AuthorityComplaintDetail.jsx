import ComplaintVoiceNote from '../../components/ComplaintVoiceNote';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import ModalDialog from '../../components/ModalDialog';
import { AlertTriangle } from 'lucide-react';

export default function AuthorityComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Upload Resolution Evidence Modal
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [afterFile, setAfterFile] = useState(null);
  const [afterUrl, setAfterUrl] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState(
    'Repair work completed on site and inspected.'
  );

  // Request more info modal
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoText, setInfoText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/complaints/${id}`);
      const c = res.data.data;
      setComplaint(c);
      if (c.resolutionEvidence?.images?.[0]) {
        setAfterUrl(c.resolutionEvidence.images[0]);
      }
      if (c.resolutionEvidence?.notes) {
        setResolutionNotes(c.resolutionEvidence.notes);
      }
    } catch {
      setError('Failed to load complaint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleLifecycleChange = async (nextStatus, note) => {
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/status`, { status: nextStatus, notes: note });
      setStatusMessage(`Status updated to ${nextStatus}.`);
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUploadResolutionProof = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      let resolvedImage = afterUrl.trim();
      if (afterFile) {
        const fd = new FormData();
        fd.append('evidence', afterFile);
        const upRes = await api.post(`/complaints/${id}/evidence`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const items = upRes.data.data || [];
        if (items.length > 0) {
          resolvedImage = items[items.length - 1].url;
          setAfterUrl(resolvedImage);
        }
      }
      setUploadModalOpen(false);
      setStatusMessage('Resolution photo staged. Tap "Mark resolved" to submit for citizen check.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload evidence');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkResolved = async () => {
    setActionLoading(true);
    try {
      const images = afterUrl ? [afterUrl] : [];
      await api.post(`/complaints/${id}/resolve`, {
        notes: resolutionNotes || 'Work completed on ground.',
        images,
      });
      setStatusMessage('Marked resolved and sent for citizen verification.');
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark resolved');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async (e) => {
    e.preventDefault();
    if (!infoText.trim()) return;
    setActionLoading(true);
    try {
      await api.post(`/complaints/${id}/comment`, {
        message: infoText,
        requestMoreInfo: true,
      });
      setInfoText('');
      setInfoModalOpen(false);
      setStatusMessage('Information request sent to citizen.');
      await fetchComplaint();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not send request');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-xs text-slate-400">Loading complaint...</div>;
  }

  if (error || !complaint) {
    return (
      <div className="p-6 text-center bg-white rounded-2xl border border-slate-200 m-4 space-y-2">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <div className="font-bold text-sm text-slate-800">Complaint not found</div>
        <Link to="/authority/complaints" className="text-xs font-bold text-authority-700 hover:underline">
          Back to queue
        </Link>
      </div>
    );
  }

  const citizenPhoto = complaint.evidence?.[0];
  const hasAfterPhoto = Boolean(afterUrl || complaint.resolutionEvidence?.images?.length > 0);
  const afterPhotoDisplay = complaint.resolutionEvidence?.images?.[0] || afterUrl;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · AUTHORITY"
        title={complaint.complaintId}
        subtitle={`${complaint.category} · ${complaint.status.replace('_', ' ').toLowerCase()}`}
        variant="authority"
        backTo="/authority/complaints"
        backLabel="Queue"
      />

      <div className="px-4 sm:px-0 space-y-3 max-w-2xl">
        {statusMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium">
            {statusMessage}
          </div>
        )}

        {/* Quick Status Transition Strip */}
        {['SUBMITTED', 'AI_ANALYZED', 'ASSIGNED', 'ACCEPTED', 'REOPENED'].includes(complaint.status) && (
          <div className="flex flex-wrap gap-2">
            {['SUBMITTED', 'AI_ANALYZED'].includes(complaint.status) && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleLifecycleChange('ACCEPTED', 'Accepted by officer')}
                className="px-3.5 py-2 bg-white border border-slate-300 text-slate-800 font-bold text-xs rounded-xl hover:bg-slate-50"
              >
                Accept case
              </button>
            )}
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => handleLifecycleChange('IN_PROGRESS', 'Field work started')}
              className="px-3.5 py-2 bg-white border border-slate-300 text-slate-800 font-bold text-xs rounded-xl hover:bg-slate-50"
            >
              Start work
            </button>
          </div>
        )}

        {/* AI analysis (advisory) */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 shadow-2xs">
          <h2 className="text-xs font-bold text-slate-500">AI analysis (advisory)</h2>
          <div className="text-sm font-bold text-slate-900">
            {complaint.aiAnalysis?.suggestedCategory || complaint.category},{' '}
            {(complaint.aiAnalysis?.estimatedSeverity || complaint.severity).toLowerCase()} severity
          </div>
          <div className="text-xs text-slate-500">
            Confidence {complaint.aiAnalysis?.confidence || 91}%
          </div>
        </section>

        {complaint.voiceRecording?.mimeType && <ComplaintVoiceNote complaintId={complaint._id} />}
        {/* Evidence Card */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Evidence</h2>
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-2xs">
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">Citizen photo</div>
                <div className="text-xs text-slate-500">Before repair</div>
              </div>
              {citizenPhoto?.url ? (
                <a
                  href={citizenPhoto.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-authority-700 hover:underline"
                >
                  View photo
                </a>
              ) : (
                <span className="text-xs text-slate-400">Text report</span>
              )}
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">After photo</div>
                <div className="text-xs text-slate-500">
                  {hasAfterPhoto ? 'Ready for review' : 'Not uploaded yet'}
                </div>
              </div>
              {hasAfterPhoto ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Uploaded
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  Pending
                </span>
              )}
            </div>

            {afterPhotoDisplay && (
              <div className="p-3">
                <img
                  src={afterPhotoDisplay}
                  alt="After repair proof"
                  className="w-full h-40 object-cover rounded-xl border border-slate-200"
                />
              </div>
            )}
          </div>
        </section>

        {/* Primary Action Stack matching Screen 20 */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="w-full py-3.5 bg-authority-700 hover:bg-authority-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
          >
            Upload resolution evidence
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={handleMarkResolved}
            className="w-full py-3 bg-white hover:bg-slate-50 text-authority-700 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
          >
            Mark resolved
          </button>

          <button
            type="button"
            onClick={() => setInfoModalOpen(true)}
            className="w-full py-3 bg-white hover:bg-slate-50 text-authority-700 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
          >
            Request more information
          </button>
        </div>
      </div>

      {/* Upload Resolution Proof Modal */}
      <ModalDialog
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload resolution evidence"
        subtitle="Attach after-repair photo and remediation notes"
      >
        <form onSubmit={handleUploadResolutionProof} className="space-y-3.5">
          <div className="civic-field">
            <label htmlFor="after-file" className="block text-xs font-bold text-slate-700 mb-1">
              Upload photo file
            </label>
            <input
              id="after-file"
              type="file"
              accept="image/*"
              onChange={(e) => setAfterFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-authority-50 file:text-authority-700 file:font-bold"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="after-url" className="block text-xs font-bold text-slate-700 mb-1">
              Or paste photo URL
            </label>
            <input
              id="after-url"
              type="url"
              value={afterUrl}
              onChange={(e) => setAfterUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <div className="civic-field">
            <label htmlFor="res-notes" className="block text-xs font-bold text-slate-700 mb-1">
              Work notes
            </label>
            <textarea
              id="res-notes"
              rows="3"
              required
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUploadModalOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-xs font-bold text-white bg-authority-700 rounded-xl"
            >
              {actionLoading ? 'Saving...' : 'Save evidence'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Request More Information Modal */}
      <ModalDialog
        open={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        title="Request more information"
        subtitle={`Message will notify the reporting citizen (${complaint.complaintId})`}
      >
        <form onSubmit={handleRequestInfo} className="space-y-3">
          <div className="civic-field">
            <label htmlFor="info-msg" className="block text-xs font-bold text-slate-700 mb-1">
              Question or note
            </label>
            <textarea
              id="info-msg"
              rows="3"
              required
              autoFocus
              value={infoText}
              onChange={(e) => setInfoText(e.target.value)}
              placeholder="e.g. Please share a clearer photo or nearby pole number."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInfoModalOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-xs font-bold text-white bg-authority-700 rounded-xl"
            >
              {actionLoading ? 'Sending...' : 'Send request'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
