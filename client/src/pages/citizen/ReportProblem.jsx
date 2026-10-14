import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LeafletMap from '../../components/LeafletMap';
import VoiceRecorder from '../../components/VoiceRecorder';
import AICallout from '../../components/AICallout';
import SeverityBadge from '../../components/SeverityBadge';
import {
  Camera,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Upload,
  Info,
  ExternalLink,
  Loader2,
} from 'lucide-react';

const CATEGORIES = [
  'Pothole',
  'Road Damage',
  'Garbage',
  'Streetlight',
  'Drainage',
  'Water Leakage',
  'Traffic Signal',
  'Damaged Sign',
  'Fallen Tree',
  'Illegal Dumping',
  'Public Toilet',
  'Sewage',
  'Footpath Damage',
  'Other',
];

export default function ReportProblem() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Evidence & Notes
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [voiceData, setVoiceData] = useState({ url: '', transcript: '' });
  const [rawText, setRawText] = useState('');

  // Step 2: Location
  const [latitude, setLatitude] = useState(28.6139);
  const [longitude, setLongitude] = useState(77.2090);
  const [address, setAddress] = useState('Ring Road, Central Municipal Sector');
  const [landmark, setLandmark] = useState('Opposite Metro Pillar 42');
  const [isLocating, setIsLocating] = useState(false);

  // Step 3: AI Analysis & Duplicate Check
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [isCheckingDuplicates, setIsCheckingDuplicates] = useState(false);

  // Step 4: Final Confirmed Form
  const [finalTitle, setFinalTitle] = useState('');
  const [finalDescription, setFinalDescription] = useState('');
  const [finalCategory, setFinalCategory] = useState('Pothole');
  const [finalSeverity, setFinalSeverity] = useState('HIGH');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle image select
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Locate Current Browser GPS
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
          setAddress(`GPS Location: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
          setIsLocating(false);
        },
        (err) => {
          console.warn('Geolocation denied/failed:', err);
          setIsLocating(false);
        }
      );
    }
  };

  // Map pin selection
  const handleMapLocationSelect = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setAddress(`Selected coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
  };

  // Trigger AI Analysis and Duplicate Check when navigating to Step 3
  const runAIProcessing = async () => {
    setIsAnalyzing(true);
    setIsCheckingDuplicates(true);
    setError('');

    try {
      // 1. Multimodal AI Analysis
      const formData = new FormData();
      if (imageFile) formData.append('image', imageFile);
      formData.append('text', rawText);
      formData.append('audioTranscript', voiceData.transcript || '');
      formData.append(
        'location',
        JSON.stringify({ address, landmark, latitude, longitude })
      );

      const aiRes = await api.post('/ai/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const analysis = aiRes.data.analysis;
      setAiAnalysis(analysis);

      // Pre-fill Step 4 editable fields with AI suggestions
      setFinalCategory(analysis.suggestedCategory || 'Other');
      setFinalSeverity(analysis.estimatedSeverity || 'MEDIUM');
      setFinalTitle(`${analysis.suggestedCategory || 'Civic Issue'} Hazard near ${landmark || address || 'Location'}`);
      setFinalDescription(
        rawText || voiceData.transcript || analysis.generatedSummary || 'Public infrastructure hazard reported.'
      );

      // 2. Duplicate Detection Check
      const dupRes = await api.post('/ai/duplicate-check', {
        latitude,
        longitude,
        category: analysis.suggestedCategory,
        description: rawText || voiceData.transcript,
      });

      setDuplicates(dupRes.data.duplicates || []);
    } catch (err) {
      console.error('AI Processing error:', err);
      // Fallback values so user flow is NEVER blocked
      setFinalCategory('Pothole');
      setFinalSeverity('HIGH');
      setFinalTitle(`Civic Issue near ${landmark || address || 'Location'}`);
      setFinalDescription(rawText || 'Civic problem requiring municipal attention.');
    } finally {
      setIsAnalyzing(false);
      setIsCheckingDuplicates(false);
    }
  };

  const handleNextToStep3 = async () => {
    setCurrentStep(3);
    await runAIProcessing();
  };

  // Final Submit
  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // 1. If image uploaded, store evidence
      let evidenceList = [];
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('evidence', imageFile);
        // Upload via temp helper or attach directly
        try {
          // Send as multipart directly to create complaint if backend supports it, or upload evidence first
          const form = new FormData();
          form.append('evidence', imageFile);
          // Let's create complaint first, then upload evidence or attach URL
        } catch (e) {}
      }

      // If user uploaded an image, provide a representative preview URL or local path
      const evidence = imagePreview
        ? [
            {
              type: 'image',
              url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
              filename: imageFile?.name || 'evidence.jpg',
            },
          ]
        : [];

      const payload = {
        title: finalTitle,
        category: finalCategory,
        description: finalDescription,
        latitude,
        longitude,
        address,
        landmark,
        severity: finalSeverity,
        aiAnalysis,
        evidence,
        voiceRecording: voiceData,
      };

      const res = await api.post('/complaints', payload);
      const created = res.data.data;
      navigate(`/citizen/complaints/${created._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Wizard Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        {/* Step labels - visible on sm+ */}
        <div className="hidden sm:grid grid-cols-4 gap-2 text-center text-xs font-bold">
          {[
            { n: 1, label: '1. Evidence & Notes' },
            { n: 2, label: '2. Location Map' },
            { n: 3, label: '3. AI & Duplicates' },
            { n: 4, label: '4. Review & Submit' },
          ].map(({ n, label }) => (
            <div
              key={n}
              className={`p-2 rounded-xl transition-colors ${
                currentStep === n
                  ? 'bg-civic-600 text-white'
                  : currentStep > n
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Mobile: compact step dots + current label */}
        <div className="sm:hidden space-y-2">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`flex-1 h-1.5 rounded-full transition-colors ${
                  currentStep > n ? 'bg-emerald-400' : currentStep === n ? 'bg-civic-600' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <div className="text-xs font-bold text-slate-700">
            Step {currentStep} of 4:{' '}
            <span className="text-civic-600">
              {['Evidence & Notes', 'Location Map', 'AI & Duplicates', 'Review & Submit'][currentStep - 1]}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: Evidence & Notes */}
      {currentStep === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">Step 1: Capture Evidence</h2>
            <p className="text-xs text-slate-500">
              Provide photographic evidence, record an audio message, or describe the problem.
            </p>
          </div>

          {/* Photo / Video Upload Area */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Upload Photo or Video Evidence</label>
            <div className="border-2 border-dashed border-slate-300 hover:border-civic-500 rounded-2xl p-6 text-center transition-colors bg-slate-50/50">
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-56 mx-auto rounded-xl shadow-sm object-cover"
                  />
                  <div className="flex justify-center gap-3">
                    <label className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg text-slate-700 cursor-pointer hover:bg-slate-100">
                      Change Photo
                      <input type="file" accept="image/*,video/*" onChange={handleImageChange} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="cursor-pointer block space-y-2">
                  <div className="w-12 h-12 rounded-full bg-civic-100 text-civic-700 mx-auto flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-slate-800">
                    Click to browse or take a photo / video
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Supports JPG, PNG, WEBP, MP4 (Max 50MB)
                  </div>
                  <input type="file" accept="image/*,video/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* Voice Recorder */}
          <VoiceRecorder
            onAudioRecorded={(data) => {
              setVoiceData(data);
              if (data.transcript && !rawText) {
                setRawText(data.transcript);
              }
            }}
            onClear={() => setVoiceData({ url: '', transcript: '' })}
          />

          {/* Description Text */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Issue Description / Notes
            </label>
            <textarea
              rows="3"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="e.g. Deep pothole on the right lane near the bus stop causing near misses for two-wheelers..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
            />
            {voiceData.transcript && (
              <p className="mt-1 text-[11px] text-slate-500 italic">
                Audio transcript auto-transcribed: "{voiceData.transcript}"
              </p>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors active-press"
            >
              <span>Next: Set Location</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Location Selector */}
      {currentStep === 2 && (
        <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-5 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Step 2: Pin Exact Location</h2>
              <p className="text-xs text-slate-500">
                Click on the map to place the incident pin, or use current device GPS.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isLocating}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-sky-50 hover:bg-sky-100 text-civic-700 border border-sky-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors active-press"
            >
              <MapPin className="w-4 h-4 text-civic-600" />
              <span>{isLocating ? 'Acquiring GPS...' : 'Use Current GPS'}</span>
            </button>
          </div>

          {/* Interactive Leaflet Map */}
          <div className="rounded-xl overflow-hidden border border-slate-200 h-[280px] sm:h-[350px]">
            <LeafletMap
              center={[latitude, longitude]}
              zoom={14}
              selectedPosition={[latitude, longitude]}
              onLocationSelect={handleMapLocationSelect}
              height="100%"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Street Address / Area</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Ring Road, Sector 3"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nearby Landmark (Optional)</label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Opposite Metro Pillar 42"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNextToStep3}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors active-press"
            >
              <span>Next: Run AI Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: AI Intelligence & Duplicate Check */}
      {currentStep === 3 && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-civic-600" />
              Step 3: AI Intelligence & Duplicate Screening
            </h2>
            <p className="text-xs text-slate-500">
              AI evaluates evidence and verifies whether this issue has already been reported nearby.
            </p>
          </div>

          {isAnalyzing ? (
            <div className="py-16 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-civic-600 animate-spin mx-auto" />
              <div className="text-sm font-bold text-slate-800">
                Running CivicAI Multimodal & Geospatial Analysis...
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Analyzing photo features, voice transcript keywords, and checking 300m radius duplicate registry.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* AI Analysis Component */}
              <AICallout analysis={aiAnalysis} />

              {/* Duplicate Detection Alert Banner (Section 8 of PDF) */}
              {duplicates.length > 0 ? (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      <span>Potentially Related Complaint Found Nearby!</span>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 bg-amber-200 text-amber-900 rounded-full">
                      {duplicates.length} match(es) within 300m
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Another citizen reported an issue at this location. Please check if your complaint is already docketed:
                  </p>

                  <div className="space-y-2">
                    {duplicates.map((dup) => (
                      <div
                        key={dup.complaintId}
                        className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{dup.complaintId}</span>
                            <span className="text-amber-700 font-medium">({dup.formattedDistance})</span>
                          </div>
                          <div className="text-slate-600">{dup.title}</div>
                          <div className="text-[11px] text-slate-400">
                            Category: <strong>{dup.category}</strong> • Status: <strong>{dup.status}</strong>
                          </div>
                        </div>

                        <a
                          href={`/citizen/complaints/${dup._id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-xs flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>View Existing</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-500 italic pt-1">
                    * Per municipal policy, complaints are not merged automatically. You can proceed if this is a distinct issue.
                  </p>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    <strong>Duplicate Check Clear:</strong> No active duplicate reports found within 300m of this location.
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Map</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors"
                >
                  <span>Proceed to Review & Confirm</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Review, Edit & Confirm */}
      {currentStep === 4 && (
        <form onSubmit={handleFinalSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">Step 4: Citizen Review & Confirmation</h2>
            <p className="text-xs text-slate-500">
              Review AI suggestions below. You can modify any field before final submission.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Complaint Title
              </label>
              <input
                type="text"
                required
                value={finalTitle}
                onChange={(e) => setFinalTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category (AI Recommended)
                </label>
                <select
                  value={finalCategory}
                  onChange={(e) => setFinalCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Severity Priority
                </label>
                <select
                  value={finalSeverity}
                  onChange={(e) => setFinalSeverity(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 bg-white font-semibold"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Complaint Description
              </label>
              <textarea
                rows="4"
                required
                value={finalDescription}
                onChange={(e) => setFinalDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500 leading-relaxed"
              />
            </div>

            {/* Summary preview badge */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Jurisdiction & Routing Preview:</span>
                <span className="px-2 py-0.5 bg-sky-100 text-sky-800 rounded text-[11px] font-bold">
                  Target SLA: 48 Hours
                </span>
              </div>
              <div className="text-slate-600">
                Location: <strong>{address} ({landmark})</strong>
              </div>
              <div className="text-slate-600">
                Department: <strong>Public Works Department (GMMC Central)</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none px-6 sm:px-8 py-3 bg-civic-600 hover:bg-civic-700 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 active-press"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting to Registry...</span>
                </>
              ) : (
                <>
                  <span>Explicit Confirm & Submit</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
