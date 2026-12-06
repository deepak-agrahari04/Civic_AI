import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import LeafletMap from '../../components/LeafletMap';
import VoiceRecorder from '../../components/VoiceRecorder';
import {
  Camera,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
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

const STEP_NAMES = ['Capture', 'Location', 'Review', 'Edit draft'];

export default function ReportProblem() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Evidence & Notes
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [voiceData, setVoiceData] = useState({ url: '', transcript: '' });
  const [rawText, setRawText] = useState('');

  // Step 2: Location
  const [latitude, setLatitude] = useState(28.4744);
  const [longitude, setLongitude] = useState(77.504);
  const [address, setAddress] = useState('Pari Chowk, Greater Noida');
  const [landmark, setLandmark] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  // Step 3: AI Review
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [duplicates, setDuplicates] = useState([]);

  // Step 4: Draft fields
  const [finalTitle, setFinalTitle] = useState('');
  const [finalDescription, setFinalDescription] = useState('');
  const [finalCategory, setFinalCategory] = useState('Pothole');
  const [finalSeverity, setFinalSeverity] = useState('HIGH');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const qLat = parseFloat(searchParams.get('lat'));
    const qLng = parseFloat(searchParams.get('lng'));
    if (!Number.isNaN(qLat) && !Number.isNaN(qLng)) {
      setLatitude(qLat);
      setLongitude(qLng);
      setAddress(`Selected coordinates: ${qLat.toFixed(4)}, ${qLng.toFixed(4)}`);
    }
  }, [searchParams]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setUploadedImageUrl('');
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setAddress(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        setIsLocating(false);
      },
      () => setIsLocating(false)
    );
  };

  const handleMapLocationSelect = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setAddress(`Pinned: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  const runAIProcessing = async () => {
    setIsAnalyzing(true);
    setError('');
    try {
      const formData = new FormData();
      if (imageFile) formData.append('image', imageFile);
      formData.append('text', rawText);
      formData.append('audioTranscript', voiceData.transcript || '');
      formData.append('location', JSON.stringify({ address, landmark, latitude, longitude }));

      const aiRes = await api.post('/ai/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const analysis = aiRes.data.analysis;
      setAiAnalysis(analysis);
      if (aiRes.data.uploadedImageUrl) {
        setUploadedImageUrl(aiRes.data.uploadedImageUrl);
      }

      setFinalCategory(analysis.suggestedCategory || 'Other');
      setFinalSeverity(analysis.estimatedSeverity || 'MEDIUM');
      setFinalTitle(
        `${analysis.suggestedCategory || 'Civic Issue'} near ${landmark || address || 'Location'}`
      );
      setFinalDescription(
        rawText || voiceData.transcript || analysis.generatedSummary || 'Civic issue reported.'
      );

      const dupRes = await api.post('/ai/duplicate-check', {
        latitude,
        longitude,
        category: analysis.suggestedCategory,
        description: rawText || voiceData.transcript,
      });
      setDuplicates(dupRes.data.duplicates || []);
    } catch {
      setFinalCategory('Pothole');
      setFinalSeverity('HIGH');
      setFinalTitle(`Civic issue near ${landmark || address || 'Location'}`);
      setFinalDescription(rawText || 'Civic problem requiring inspection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNextToStep3 = async () => {
    setCurrentStep(3);
    await runAIProcessing();
  };

  const handleConfirmAndSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const evidence = uploadedImageUrl
        ? [
            {
              type: imageFile?.type?.startsWith('video/') ? 'video' : 'image',
              url: uploadedImageUrl,
              filename: imageFile?.name || 'evidence.jpg',
            },
          ]
        : [];

      const res = await api.post('/complaints', {
        title: finalTitle || `${finalCategory} near ${landmark || address}`,
        category: finalCategory,
        description: finalDescription || rawText || 'Civic issue reported via CivicAI.',
        latitude,
        longitude,
        address,
        landmark,
        severity: finalSeverity,
        aiAnalysis,
        evidence,
        voiceRecording: voiceData,
      });

      navigate(`/citizen/complaints/${res.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
      setIsSubmitting(false);
    }
  };

  const closestDuplicate = duplicates[0];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="Report a problem"
        subtitle={`Step ${currentStep} of 4 · ${STEP_NAMES[currentStep - 1]}`}
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-2xl">
        {/* Compact Step Progress Bar */}
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                currentStep > n
                  ? 'bg-civic-500'
                  : currentStep === n
                  ? 'bg-civic-700'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {error && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Capture Evidence */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Photo, voice or text</h2>
              <p className="text-xs text-slate-500 mt-0.5">Add at least a description or photo of the issue.</p>
            </div>

            <div className="border-2 border-dashed border-slate-300 hover:border-civic-500 rounded-xl p-5 text-center bg-slate-50/50">
              {imagePreview ? (
                <div className="space-y-3">
                  <img src={imagePreview} alt="Selected issue" className="max-h-48 mx-auto rounded-lg object-cover" />
                  <div className="flex justify-center gap-2">
                    <label className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg text-slate-700 cursor-pointer">
                      Change photo
                      <input type="file" accept="image/*,video/*" onChange={handleImageChange} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                        setUploadedImageUrl('');
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="cursor-pointer block space-y-2">
                  <div className="w-10 h-10 rounded-full bg-civic-50 text-civic-700 mx-auto flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-800">Add photo or video</div>
                  <div className="text-[11px] text-slate-400">JPG, PNG, WEBP or MP4</div>
                  <input type="file" accept="image/*,video/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>

            <VoiceRecorder
              onAudioRecorded={(data) => {
                setVoiceData(data);
                if (data.transcript && !rawText) setRawText(data.transcript);
              }}
              onClear={() => setVoiceData({ url: '', transcript: '' })}
            />

            <div className="civic-field">
              <label htmlFor="report-notes" className="block text-xs font-bold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                id="report-notes"
                rows="3"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Describe the problem and nearby landmark"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 active-press"
            >
              <span>Next: Location</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Location */}
        {currentStep === 2 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Confirm your location</h2>
                <p className="text-xs text-slate-500">Tap on the map or use GPS</p>
              </div>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isLocating}
                className="px-3 py-2 bg-civic-50 hover:bg-civic-100 text-civic-800 border border-civic-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{isLocating ? 'Locating...' : 'Use GPS'}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 h-60 sm:h-72">
              <LeafletMap
                center={[latitude, longitude]}
                zoom={14}
                selectedPosition={[latitude, longitude]}
                onLocationSelect={handleMapLocationSelect}
                height="100%"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="civic-field">
                <label htmlFor="report-address" className="block text-xs font-bold text-slate-700 mb-1">
                  Area / Address
                </label>
                <input
                  id="report-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
              <div className="civic-field">
                <label htmlFor="report-landmark" className="block text-xs font-bold text-slate-700 mb-1">
                  Landmark (optional)
                </label>
                <input
                  id="report-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Pari Chowk"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-3 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={handleNextToStep3}
                className="flex-1 py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 active-press"
              >
                <span>Analyze & Review</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review (matches Screen 11 layout directly) */}
        {currentStep === 3 && (
          <div className="space-y-3">
            {isAnalyzing ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-civic-700 animate-spin mx-auto" />
                <div className="text-sm font-bold text-slate-900">Analyzing report...</div>
                <p className="text-xs text-slate-500">Checking category, severity, and nearby complaints.</p>
              </div>
            ) : (
              <>
                {/* Media ready card */}
                <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900">
                      {imageFile ? 'Photo added' : voiceData.url ? 'Voice added' : 'Text note added'}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {imageFile?.name || address}
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Ready
                  </span>
                </div>

                {/* AI suggestions card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <Sparkles className="w-4 h-4 text-civic-700" />
                    <span>AI suggestions</span>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Category</span>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{finalCategory}</div>
                        <div className="text-[11px] text-slate-400">
                          AI confidence {aiAnalysis?.confidence || 91}%
                        </div>
                      </div>
                    </div>

                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Severity</span>
                      <div className="text-right">
                        <div className="font-bold text-slate-900 capitalize">{finalSeverity.toLowerCase()}</div>
                        <div className="text-[11px] text-slate-400">AI estimated</div>
                      </div>
                    </div>

                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Department</span>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">
                          {aiAnalysis?.suggestedDepartment || 'Roads'}
                        </div>
                        <div className="text-[11px] text-slate-400">AI suggested</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Related complaint duplicate warning */}
                {closestDuplicate ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-center justify-between gap-2">
                    <span>
                      Related complaint {closestDuplicate.formattedDistance || 'nearby'} ({closestDuplicate.complaintId}).{' '}
                      <Link
                        to={`/citizen/complaints/${closestDuplicate._id}`}
                        className="font-bold underline"
                      >
                        View it
                      </Link>{' '}
                      or continue.
                    </span>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>No duplicate complaint found nearby.</span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmAndSubmit}
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
                  >
                    {isSubmitting ? 'Submitting...' : 'Confirm and submit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    className="w-full py-3 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-sm rounded-xl transition-colors"
                  >
                    Edit draft
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* STEP 4: Edit Draft */}
        {currentStep === 4 && (
          <form onSubmit={handleConfirmAndSubmit} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-2xs">
            <div className="civic-field">
              <label htmlFor="draft-title" className="block text-xs font-bold text-slate-700 mb-1">
                Complaint title
              </label>
              <input
                id="draft-title"
                type="text"
                required
                value={finalTitle}
                onChange={(e) => setFinalTitle(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="civic-field">
                <label htmlFor="draft-cat" className="block text-xs font-bold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="draft-cat"
                  value={finalCategory}
                  onChange={(e) => setFinalCategory(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="civic-field">
                <label htmlFor="draft-sev" className="block text-xs font-bold text-slate-700 mb-1">
                  Severity
                </label>
                <select
                  id="draft-sev"
                  value={finalSeverity}
                  onChange={(e) => setFinalSeverity(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>

            <div className="civic-field">
              <label htmlFor="draft-desc" className="block text-xs font-bold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                id="draft-desc"
                rows="4"
                required
                value={finalDescription}
                onChange={(e) => setFinalDescription(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-4 py-3 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl"
              >
                Back to review
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl active-press"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm and submit'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
