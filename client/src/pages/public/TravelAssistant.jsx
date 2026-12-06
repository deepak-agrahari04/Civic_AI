import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  GitFork,
  Home,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Navigation,
  Search,
  Send,
  Share2,
  TrainFront,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import ModalDialog from '../../components/ModalDialog';

// ─── Localized Copy (English & Hindi) ────────────────────────────────────────
const STRINGS = {
  en: {
    routeHeader: 'Route',
    trainsHeader: 'Trains',
    chatHeader: 'Ask AI',
    fromLabel: 'FROM',
    toLabel: 'TO',
    fromPlaceholder: 'Select starting station',
    toPlaceholder: 'Select destination station',
    showRoute: 'Show Route',
    findingRoute: 'Finding route...',
    timeDisclaimer:
      'Time shown is estimated travel time only. Passengers are advised to keep extra time to travel.',
    minutes: 'Minutes',
    lineChanges: 'Line Changes',
    stations: 'Stations',
    tokenFare: 'Token Fare',
    swapAria: 'Swap origin and destination stations',
    shareAria: 'Share route summary',
    copiedToast: 'Route copied to clipboard',
    speak: 'Listen',
    stopSpeak: 'Stop',
    pickerTitle: 'Select Metro Station',
    pickerSubtitle: 'Search across Delhi NCR & Noida Metro lines',
    searchPlaceholder: 'Type station name (e.g. Pari Chowk, Rajiv Chowk)...',
    noStationsMatch: 'No matching stations found.',
    routeNotFoundTitle: 'Route not found',
    routeNotFoundBody:
      'Could not find a direct metro route between those stations. Check spelling or ask the AI assistant.',
    openAskAi: 'Ask Travel AI instead',
    editSearch: 'Change stations',
    // Trains tab
    fromCityPlaceholder: 'e.g. New Delhi',
    toCityPlaceholder: 'e.g. Lucknow',
    findTrains: 'Find Trains',
    trainsFound: 'Available Trains',
    noTrainsFound: 'No trains found for this route in offline dataset. Check IRCTC for live trains.',
    railWalkwayTitle: 'Metro-to-Railway Walking Guide',
    // Platform verification
    platformTitle: 'Community Platform Info',
    platformQuestion: 'Is this platform correct?',
    platformYes: 'Yes',
    platformNo: 'No, report another',
    platformSelectLabel: 'Select the actual platform:',
    platformThanks: 'Thanks! Platform report saved.',
    platformDisclaimer:
      'Platform information may change. Please check the station display or official announcement.',
    communityReported: 'Most community-reported',
    reports: 'reports',
    noPlatformReports: 'No platform reports submitted for this train today.',
    // Chat tab
    chatGreeting: 'Hello! Where do you want to go?\nAsk in English or Hindi about metro routes, trains, or station walking directions.',
    chatPlaceholder: 'Ask metro route, train, or station...',
    useLocation: 'Use My Location',
    voice: 'Voice',
    listening: 'Listening...',
    thinking: 'Finding your route...',
    quickMetro: 'Botanical Garden to Rajiv Chowk',
    quickTrain: 'Trains from New Delhi to Lucknow',
    quickWalk: 'New Delhi metro to railway station',
    // Bottom nav
    navHome: 'Home',
    navRoute: 'Route',
    navTrains: 'Trains',
    navChat: 'Ask AI',
  },
  hi: {
    routeHeader: 'रूट',
    trainsHeader: 'ट्रेनें',
    chatHeader: 'AI सहायक',
    fromLabel: 'कहाँ से (FROM)',
    toLabel: 'कहाँ तक (TO)',
    fromPlaceholder: 'शुरुआती स्टेशन चुनें',
    toPlaceholder: 'मंजिल स्टेशन चुनें',
    showRoute: 'रूट देखें',
    findingRoute: 'रूट खोजा जा रहा है...',
    timeDisclaimer:
      'दिखाया गया समय केवल अनुमानित यात्रा समय है। यात्रियों को अतिरिक्त समय लेकर चलने की सलाह दी जाती है।',
    minutes: 'मिनट',
    lineChanges: 'लाइन बदलाव',
    stations: 'स्टेशन',
    tokenFare: 'टोकन किराया',
    swapAria: 'स्टेशन आपस में बदलें',
    shareAria: 'रूट साझा करें',
    copiedToast: 'रूट क्लिपबोर्ड पर कॉपी हो गया',
    speak: 'सुनें',
    stopSpeak: 'रोकें',
    pickerTitle: 'मेट्रो स्टेशन चुनें',
    pickerSubtitle: 'दिल्ली एनसीआर और नोएडा मेट्रो स्टेशन खोजें',
    searchPlaceholder: 'स्टेशन का नाम लिखें (जैसे Pari Chowk, Rajiv Chowk)...',
    noStationsMatch: 'कोई मिलता स्टेशन नहीं मिला।',
    routeNotFoundTitle: 'रूट नहीं मिला',
    routeNotFoundBody:
      'इन स्टेशनों के बीच सीधा मेट्रो रूट नहीं मिला। नाम जांचें या AI सहायक से पूछें।',
    openAskAi: 'AI सहायक से पूछें',
    editSearch: 'स्टेशन बदलें',
    fromCityPlaceholder: 'जैसे New Delhi',
    toCityPlaceholder: 'जैसे Lucknow',
    findTrains: 'ट्रेन खोजें',
    trainsFound: 'उपलब्ध ट्रेनें',
    noTrainsFound: 'इस रूट के लिए ऑफलाइन डेटा में ट्रेन नहीं मिली। लाइव स्टेटस IRCTC पर देखें।',
    railWalkwayTitle: 'मेट्रो से रेलवे स्टेशन पैदल मार्ग',
    platformTitle: 'समुदाय द्वारा प्लेटफार्म जानकारी',
    platformQuestion: 'क्या यह प्लेटफार्म सही है?',
    platformYes: 'हाँ, सही है',
    platformNo: 'नहीं, दूसरा बताएं',
    platformSelectLabel: 'सही प्लेटफार्म नंबर चुनें:',
    platformThanks: 'धन्यवाद! आपकी रिपोर्ट सेव हो गई।',
    platformDisclaimer:
      'प्लेटफार्म जानकारी बदल सकती है। कृपया स्टेशन डिस्प्ले या आधिकारिक घोषणा जरूर देखें।',
    communityReported: 'सबसे अधिक लोगों द्वारा बताया गया',
    reports: 'रिपोर्ट',
    noPlatformReports: 'आज इस ट्रेन के लिए अभी कोई प्लेटफार्म रिपोर्ट नहीं है।',
    chatGreeting: 'नमस्ते! आप कहाँ जाना चाहते हैं?\nमेट्रो रूट, ट्रेन या स्टेशन दिशाओं के बारे में हिंदी या अंग्रेजी में पूछें।',
    chatPlaceholder: 'मेट्रो रूट या ट्रेन पूछें...',
    useLocation: 'मेरी लोकेशन',
    voice: 'आवाज़',
    listening: 'सुन रहे हैं...',
    thinking: 'जवाब खोज रहे हैं...',
    quickMetro: 'Botanical Garden से Rajiv Chowk',
    quickTrain: 'New Delhi से Lucknow ट्रेन',
    quickWalk: 'New Delhi मेट्रो से रेलवे स्टेशन',
    navHome: 'होम',
    navRoute: 'रूट',
    navTrains: 'ट्रेन',
    navChat: 'Ask AI',
  },
};

const POPULAR_RAIL_CITIES = [
  'New Delhi',
  'Hazrat Nizamuddin',
  'Lucknow',
  'Mumbai Central',
  'Howrah',
  'Jaipur',
  'Patna',
  'Bhopal',
  'Ajmer',
  'Agra Cantt',
  'KSR Bengaluru',
  'Pune',
];

// ─── Speech Synthesis Helpers ────────────────────────────────────────────────
function cleanTextForSpeech(text, lang) {
  if (!text) return '';
  return text
    .replace(/[🚇🚂🗺️🚉⚠️✅❌📍🎤🔊🚆]/g, '')
    .replace(/[➔→]/g, lang === 'hi' ? ' से ' : ' to ')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function speakText(text, lang, onEnd) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = cleanTextForSpeech(text, lang);
  if (!clean) {
    onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((v) =>
    v.lang?.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en')
  );
  if (voice) utterance.voice = voice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

// ─── Platform Verification Card ──────────────────────────────────────────────
function PlatformVerificationCard({ data, lang, onReport }) {
  const s = STRINGS[lang];
  const [step, setStep] = useState('ask');
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const platforms = Array.from({ length: 12 }, (_, i) => i + 1);

  if (!data) return null;

  const submitPlatform = async (platformNum) => {
    setSubmitting(true);
    setSubmitErr('');
    try {
      await onReport({
        ...data.reportMeta,
        reportedPlatform: platformNum,
      });
      setStep('done');
    } catch (err) {
      setSubmitErr(err.message || 'Could not save report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-[20px] border border-slate-200/80 p-4 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
          {s.platformTitle}
        </span>
        <span className="text-[11px] font-semibold text-slate-500">
          #{data.reportMeta?.trainNumber} · {data.reportMeta?.stationName}
        </span>
      </div>

      {data.found ? (
        <div className="bg-[#edf4ee] rounded-xl p-3 text-center">
          <div className="text-lg font-extrabold text-slate-900">
            Platform {data.platform} — {s.communityReported}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">
            {data.reportCount} {s.reports}
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 text-center">
          {s.noPlatformReports}
        </div>
      )}

      <div className="bg-[#fef0a6] border border-[#ebd975] rounded-xl px-3 py-2 flex items-start gap-2">
        <Info className="w-4 h-4 text-slate-800 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] leading-snug text-slate-900 font-medium">
          {s.platformDisclaimer}
        </p>
      </div>

      {submitErr && (
        <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
          {submitErr}
        </div>
      )}

      {step === 'ask' && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-800">{s.platformQuestion}</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                if (data.found && data.platform) {
                  submitPlatform(data.platform);
                } else {
                  setStep('select');
                }
              }}
              className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              {s.platformYes}
            </button>
            <button
              type="button"
              onClick={() => setStep('select')}
              className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              {s.platformNo}
            </button>
          </div>
        </div>
      )}

      {step === 'select' && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-800">{s.platformSelectLabel}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {platforms.map((num) => (
              <button
                key={num}
                type="button"
                disabled={submitting}
                onClick={() => submitPlatform(num)}
                className="py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#18295c] hover:text-white hover:border-[#18295c] font-bold text-xs text-slate-800 transition-colors"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="text-center text-xs font-bold text-emerald-700 py-1.5">
          {s.platformThanks}
        </div>
      )}
    </div>
  );
}

// ─── Route Timeline Result View (Matches Uploaded Image 1) ──────────────────
function RouteResultView({
  routeData,
  connectionData,
  trainData,
  platformData,
  lang,
  onReportPlatform,
  onChangeSearch,
  onOpenAi,
}) {
  const s = STRINGS[lang];
  const stops = routeData?.timelineStops || [];

  return (
    <div className="space-y-4 pb-4">
      {/* Yellow Estimated Time Notice Banner */}
      <div className="bg-[#fef0a6] border border-[#ebd975] rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 shadow-2xs">
        <Info className="w-5 h-5 text-slate-900 flex-shrink-0 mt-0.5" />
        <p className="text-[12.5px] leading-snug text-slate-900 font-medium">
          {s.timeDisclaimer}
        </p>
      </div>

      {/* Missing route fallback */}
      {!routeData && !trainData && !connectionData && (
        <div className="bg-white rounded-[22px] border border-slate-200/70 p-5 text-center space-y-3 shadow-2xs">
          <div className="text-base font-bold text-slate-900">{s.routeNotFoundTitle}</div>
          <p className="text-xs text-slate-600 leading-relaxed">{s.routeNotFoundBody}</p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onChangeSearch}
              className="py-2.5 rounded-full border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              {s.editSearch}
            </button>
            <button
              type="button"
              onClick={onOpenAi}
              className="py-2.5 rounded-full bg-[#18295c] text-white text-xs font-bold hover:bg-[#101d45]"
            >
              {s.openAskAi}
            </button>
          </div>
        </div>
      )}

      {/* Metro Route Headline + 4-Metric Card + Vertical Line Timeline */}
      {routeData && (
        <>
          <div className="flex flex-wrap items-center gap-2 px-0.5 text-[22px] font-extrabold tracking-tight text-slate-900 leading-tight">
            <span>{routeData.from}</span>
            <ArrowRight className="w-5 h-5 stroke-[2.75] text-slate-900 flex-shrink-0" />
            <span>{routeData.to}</span>
          </div>

          {/* 4-Column Stats Summary Card */}
          <div className="bg-white rounded-[22px] border border-slate-200/70 shadow-xs py-3.5 px-1 grid grid-cols-4 divide-x divide-slate-200 text-center">
            <div>
              <div className="text-[20px] font-extrabold text-slate-900 leading-tight">
                {routeData.estimatedMinutes}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                {s.minutes}
              </div>
            </div>
            <div>
              <div className="text-[20px] font-extrabold text-slate-900 leading-tight">
                {routeData.lineChanges}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                {s.lineChanges}
              </div>
            </div>
            <div>
              <div className="text-[20px] font-extrabold text-slate-900 leading-tight">
                {routeData.stationCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                {s.stations}
              </div>
            </div>
            <div>
              <div className="text-[20px] font-extrabold text-slate-900 leading-tight">
                ₹{routeData.estimatedFareINR}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                {s.tokenFare}
              </div>
            </div>
          </div>

          {/* Vertical Station Timeline Card */}
          <div className="bg-white rounded-[22px] border border-slate-200/70 shadow-xs overflow-hidden divide-y divide-slate-100">
            {stops.map((stop, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === stops.length - 1;
              const prevStop = idx > 0 ? stops[idx - 1] : null;
              const upperTrackColor = prevStop ? prevStop.lineHex : stop.lineHex;
              const lowerTrackColor = stop.lineHex;

              return (
                <div key={`${stop.stationName}-${stop.stepNumber}`} className="flex items-stretch">
                  {/* Left Track + Numbered Node Column */}
                  <div className="w-16 flex-shrink-0 relative flex items-center justify-center py-3.5">
                    {!isFirst && (
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-1/2 left-1/2 -translate-x-1/2 w-2.5"
                        style={{ backgroundColor: upperTrackColor }}
                      />
                    )}
                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className="absolute top-1/2 bottom-0 left-1/2 -translate-x-1/2 w-2.5"
                        style={{ backgroundColor: lowerTrackColor }}
                      />
                    )}

                    <span
                      className="relative z-10 w-8 h-8 rounded-[10px] border-[1.5px] border-slate-800 flex items-center justify-center text-sm font-extrabold shadow-2xs"
                      style={{
                        backgroundColor: stop.lineHex,
                        color: stop.badgeText || '#0f172a',
                      }}
                    >
                      {stop.stepNumber}
                    </span>
                  </div>

                  {/* Right Station Info Column */}
                  <div className="flex-1 min-w-0 py-3.5 pr-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[16px] font-bold text-slate-900 leading-snug">
                        {stop.stationName}
                      </span>
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap pt-0.5">
                        ~{stop.elapsedMinutes}m
                      </span>
                    </div>

                    {(stop.isBoard || stop.isInterchange || stop.isDestination) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {stop.isInterchange && stop.transferFromLine && (
                          <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            Change from {stop.transferFromLine}
                          </span>
                        )}
                        <span
                          className="inline-block px-3 py-0.5 rounded-full text-[11.5px] font-bold"
                          style={{
                            backgroundColor: stop.lineHex,
                            color: stop.badgeText || '#0f172a',
                          }}
                        >
                          {stop.lineName}
                        </span>
                      </div>
                    )}

                    {stop.direction && (
                      <p className="text-[13px] font-medium text-slate-700 mt-1.5 leading-snug">
                        {stop.direction}
                      </p>
                    )}

                    {stop.walkwayNote && (
                      <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[11.5px] font-medium text-amber-900">
                        {stop.walkwayNote}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Optional Metro-to-Railway Walking Directions */}
      {connectionData && (
        <div className="bg-white rounded-[20px] border border-slate-200/70 p-4 space-y-2 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {s.railWalkwayTitle}
          </div>
          <div className="text-sm font-bold text-slate-900">
            {connectionData.metroStation} → {connectionData.railwayStation}
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">{connectionData.instructions}</p>
        </div>
      )}

      {/* Optional Matching Trains & Platform Report */}
      {trainData && trainData.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 px-1">
            {s.trainsFound}
          </div>
          {trainData.map((t) => (
            <div
              key={t.trainNumber}
              className="bg-white rounded-[20px] border border-slate-200/70 p-4 space-y-1.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">{t.trainName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                  #{t.trainNumber}
                </span>
              </div>
              <div className="text-xs font-medium text-slate-700">
                {t.from} ({t.departure}) → {t.to} ({t.arrival})
              </div>
              <div className="text-[11px] text-slate-500">Days: {t.days.join(', ')}</div>
            </div>
          ))}
          {platformData && (
            <PlatformVerificationCard
              data={platformData}
              lang={lang}
              onReport={onReportPlatform}
            />
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main AI Travel Assistant Component ──────────────────────────────────────
export default function TravelAssistant() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('route'); // 'route' | 'trains' | 'chat'
  const [routeView, setRouteView] = useState('search'); // 'search' | 'result'

  // Station directory for instant search & autocomplete
  const [stations, setStations] = useState([]);
  const [railCities, setRailCities] = useState(POPULAR_RAIL_CITIES);

  // Route form state (pre-populated like user reference for instant 1-tap lookup)
  const [fromStation, setFromStation] = useState('Pari Chowk');
  const [toStation, setToStation] = useState('Noida Sector 147');
  const [activeField, setActiveField] = useState(null); // 'from' | 'to' | null
  const [pickerTarget, setPickerTarget] = useState(null); // 'from' | 'to' | null
  const [pickerQuery, setPickerQuery] = useState('');

  // Route result state
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [routeResult, setRouteResult] = useState({
    routeData: null,
    trainData: null,
    connectionData: null,
    platformData: null,
  });
  const [shareToast, setShareToast] = useState('');

  // Trains tab state
  const [trainFrom, setTrainFrom] = useState('New Delhi');
  const [trainTo, setTrainTo] = useState('Lucknow');
  const [trainLoading, setTrainLoading] = useState(false);
  const [trainSearched, setTrainSearched] = useState(false);
  const [trainResults, setTrainResults] = useState({
    trainData: null,
    connectionData: null,
    platformData: null,
  });

  // Ask AI Chat state
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const recognitionRef = useRef(null);
  const chatBottomRef = useRef(null);
  const pickerInputRef = useRef(null);

  const fromListId = useId();
  const toListId = useId();
  const s = STRINGS[lang];

  // Fetch Metro & Rail station roster once
  useEffect(() => {
    fetch('/api/travel/stations')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.stations) setStations(data.stations);
        if (data?.railCities?.length) setRailCities(data.railCities);
      })
      .catch(() => {});
  }, []);

  // Reset Ask AI greeting cleanly when language switches
  useEffect(() => {
    setMessages([{ id: 1, role: 'bot', text: s.chatGreeting }]);
    setConversationHistory([]);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, [lang]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop?.();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatLoading, activeTab]);

  // Filtered inline autocomplete matches
  const fromSuggestions = useMemo(() => {
    if (activeField !== 'from') return [];
    const q = fromStation.trim().toLowerCase();
    return stations
      .filter((st) => !q || st.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [stations, fromStation, activeField]);

  const toSuggestions = useMemo(() => {
    if (activeField !== 'to') return [];
    const q = toStation.trim().toLowerCase();
    return stations
      .filter((st) => !q || st.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [stations, toStation, activeField]);

  const pickerMatches = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return stations
      .filter((st) => !q || st.name.toLowerCase().includes(q))
      .slice(0, 40);
  }, [stations, pickerQuery]);

  const handleSwapRoute = () => {
    setFromStation(toStation);
    setToStation(fromStation);
    setActiveField(null);
  };

  const handleSwapTrains = () => {
    setTrainFrom(trainTo);
    setTrainTo(trainFrom);
  };

  const handleShowRoute = async (e) => {
    e.preventDefault();
    setRouteError('');
    setActiveField(null);

    if (!fromStation.trim() || !toStation.trim()) {
      setRouteError('Please select both starting station and destination.');
      return;
    }

    setRouteLoading(true);
    try {
      const res = await fetch('/api/travel/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromStation.trim(),
          to: toStation.trim(),
          mode: 'metro',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not calculate route.');

      setRouteResult({
        routeData: data.routeData || null,
        trainData: data.trainData || null,
        connectionData: data.connectionData || null,
        platformData: data.platformData || null,
      });
      setRouteView('result');
    } catch (err) {
      setRouteError(err.message || 'Unable to fetch route.');
    } finally {
      setRouteLoading(false);
    }
  };

  const handleSearchTrains = async (e) => {
    e.preventDefault();
    if (!trainFrom.trim() || !trainTo.trim()) return;
    setTrainLoading(true);
    setTrainSearched(true);
    try {
      const res = await fetch('/api/travel/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: trainFrom.trim(),
          to: trainTo.trim(),
          mode: 'train',
        }),
      });
      const data = await res.json();
      setTrainResults({
        trainData: data.trainData || null,
        connectionData: data.connectionData || null,
        platformData: data.platformData || null,
      });
    } catch {
      setTrainResults({ trainData: null, connectionData: null, platformData: null });
    } finally {
      setTrainLoading(false);
    }
  };

  const handlePlatformReport = async (payload) => {
    const res = await fetch('/api/travel/platform-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Could not submit platform report.');
    }
  };

  const handleShareRoute = async () => {
    const r = routeResult.routeData;
    if (!r) return;
    const summaryText = `${r.from} -> ${r.to} | ${r.estimatedMinutes} min | ${r.lineChanges} changes | ${r.stationCount} stations | Token Fare ₹${r.estimatedFareINR}\n${(r.instructions || []).join(' ')}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `Route: ${r.from} to ${r.to}`,
          text: summaryText,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setShareToast(s.copiedToast);
        setTimeout(() => setShareToast(''), 2500);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleSpeakRoute = () => {
    const r = routeResult.routeData;
    if (!r) return;
    if (speakingId === 'route-result') {
      window.speechSynthesis?.cancel();
      setSpeakingId(null);
      return;
    }
    const textToRead =
      lang === 'hi'
        ? `${r.from} से ${r.to}। अनुमानित समय ${r.estimatedMinutes} मिनट, ${r.stationCount} स्टेशन, किराया ${r.estimatedFareINR} रुपये। ${(r.instructions || []).join(' ')}`
        : `${r.from} to ${r.to}. Estimated ${r.estimatedMinutes} minutes, ${r.stationCount} stations, token fare rupees ${r.estimatedFareINR}. ${(r.instructions || []).join(' ')}`;
    setSpeakingId('route-result');
    speakText(textToRead, lang, () => setSpeakingId(null));
  };

  // Ask AI Chat helpers
  const sendChatMessage = async (text) => {
    if (!text.trim() || chatLoading) return;
    const userText = text.trim();
    setChatInput('');
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: userText }]);
    setChatLoading(true);

    const updatedHistory = [...conversationHistory, { role: 'user', parts: [{ text: userText }] }];
    try {
      const res = await fetch('/api/travel/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          language: lang,
          conversationHistory: updatedHistory,
        }),
      });
      const data = await res.json();
      const botText = data.reply || 'Unable to answer right now.';
      const botId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        { id: botId, role: 'bot', text: botText, platformData: data.platformData || null },
      ]);
      setConversationHistory([...updatedHistory, { role: 'model', parts: [{ text: botText }] }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 2, role: 'bot', text: 'Connection issue. Please try again.' },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setChatInput(transcript);
      setIsListening(false);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const useGpsLocation = () => {
    if (!navigator.geolocation) {
      alert('Location is unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        sendChatMessage(
          lang === 'hi'
            ? `मेरी लोकेशन ${latitude.toFixed(4)}, ${longitude.toFixed(4)} है। नजदीकी मेट्रो स्टेशन बताएं।`
            : `My coordinates are ${latitude.toFixed(4)}, ${longitude.toFixed(4)}. Which metro station is closest?`
        );
      },
      () => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: 'bot',
            text:
              lang === 'hi'
                ? 'लोकेशन अनुमति नहीं मिली। कृपया अपना स्टेशन नाम टाइप करें।'
                : 'Location permission denied. Please type your starting station manually.',
          },
        ]);
      }
    );
  };

  const currentHeaderTitle =
    activeTab === 'route'
      ? s.routeHeader
      : activeTab === 'trains'
      ? s.trainsHeader
      : s.chatHeader;

  const isViewingRouteResult = activeTab === 'route' && routeView === 'result';

  return (
    <div className="min-h-[100dvh] bg-[#e1ebe3] flex items-stretch justify-center sm:py-4 sm:px-4">
      <div className="w-full max-w-[430px] bg-[#edf4ee] sm:rounded-[32px] sm:shadow-2xl sm:border sm:border-white/70 flex flex-col min-h-[100dvh] sm:min-h-[calc(100dvh-2rem)] sm:max-h-[900px] overflow-hidden relative">
        {/* ── Top Bar ── */}
        <header className="px-4 pt-4 pb-3 flex items-center justify-between bg-[#edf4ee] flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {isViewingRouteResult ? (
              <button
                type="button"
                onClick={() => {
                  setRouteView('search');
                  window.speechSynthesis?.cancel();
                  setSpeakingId(null);
                }}
                aria-label="Back to route search"
                className="w-9 h-9 -ml-1.5 rounded-full hover:bg-black/5 flex items-center justify-center text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-6 h-6 stroke-[2]" />
              </button>
            ) : (
              <Link
                to="/features"
                aria-label="Back to CivicAI Features"
                className="w-9 h-9 -ml-1.5 rounded-full hover:bg-black/5 flex items-center justify-center text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-6 h-6 stroke-[2]" />
              </Link>
            )}
            <h1 className="text-[22px] font-bold tracking-tight text-slate-900 truncate">
              {currentHeaderTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isViewingRouteResult && routeResult.routeData ? (
              <>
                <button
                  type="button"
                  onClick={handleSpeakRoute}
                  aria-label={speakingId === 'route-result' ? s.stopSpeak : s.speak}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    speakingId === 'route-result'
                      ? 'bg-[#f4d7b7] text-slate-900'
                      : 'hover:bg-black/5 text-slate-700'
                  }`}
                >
                  {speakingId === 'route-result' ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleShareRoute}
                  aria-label={s.shareAria}
                  className="w-9 h-9 -mr-1.5 rounded-full hover:bg-black/5 flex items-center justify-center text-slate-800 transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div
                className="flex items-center bg-white/85 border border-slate-200/80 rounded-full p-0.5 text-[11px] font-bold"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    lang === 'en' ? 'bg-[#18295c] text-white' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    lang === 'hi' ? 'bg-[#18295c] text-white' : 'text-slate-600'
                  }`}
                >
                  हिं
                </button>
              </div>
            )}
          </div>
        </header>

        {shareToast && (
          <div className="mx-4 mb-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold text-center">
            {shareToast}
          </div>
        )}

        {/* ── Scrollable Body Content ── */}
        <main className="flex-1 overflow-y-auto px-4 pb-6">
          {/* TAB 1: ROUTE (Search Screen & Result Timeline matching uploaded screenshots) */}
          {activeTab === 'route' && routeView === 'search' && (
            <form onSubmit={handleShowRoute} className="pt-2 space-y-5">
              {/* Grouped FROM / TO Card */}
              <div className="bg-white rounded-[22px] border border-slate-200/70 shadow-xs relative">
                <div className="relative flex">
                  {/* Blue-to-Red Connector Dots Column */}
                  <div
                    aria-hidden="true"
                    className="w-10 flex-shrink-0 flex flex-col items-center justify-between py-7 pl-1"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2b52d8] ring-4 ring-white z-10" />
                    <span className="w-[1.5px] flex-1 bg-slate-300 my-1" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626] ring-4 ring-white z-10" />
                  </div>

                  {/* Input Stack */}
                  <div className="flex-1 min-w-0 divide-y divide-slate-200/80">
                    {/* FROM Row */}
                    <div className="py-3 pr-12 flex items-center justify-between gap-2 relative">
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor="travel-from-input"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                        >
                          {s.fromLabel}
                        </label>
                        <input
                          id="travel-from-input"
                          name="fromStation"
                          type="text"
                          required
                          autoComplete="off"
                          list={fromListId}
                          value={fromStation}
                          onFocus={() => setActiveField('from')}
                          onBlur={() => setTimeout(() => setActiveField(null), 180)}
                          onChange={(e) => {
                            setFromStation(e.target.value);
                            setActiveField('from');
                          }}
                          placeholder={s.fromPlaceholder}
                          className="w-full bg-transparent text-[16px] font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none pt-0.5"
                        />
                      </div>
                      <button
                        type="button"
                        aria-label="Search starting station"
                        onClick={() => {
                          setPickerTarget('from');
                          setPickerQuery('');
                        }}
                        className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 flex-shrink-0"
                      >
                        <Search className="w-5 h-5 stroke-[2]" />
                      </button>
                    </div>

                    {/* TO Row */}
                    <div className="py-3 pr-12 flex items-center justify-between gap-2 relative">
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor="travel-to-input"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                        >
                          {s.toLabel}
                        </label>
                        <input
                          id="travel-to-input"
                          name="toStation"
                          type="text"
                          required
                          autoComplete="off"
                          list={toListId}
                          value={toStation}
                          onFocus={() => setActiveField('to')}
                          onBlur={() => setTimeout(() => setActiveField(null), 180)}
                          onChange={(e) => {
                            setToStation(e.target.value);
                            setActiveField('to');
                          }}
                          placeholder={s.toPlaceholder}
                          className="w-full bg-transparent text-[16px] font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none pt-0.5"
                        />
                      </div>
                      <button
                        type="button"
                        aria-label="Search destination station"
                        onClick={() => {
                          setPickerTarget('to');
                          setPickerQuery('');
                        }}
                        className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 flex-shrink-0"
                      >
                        <Search className="w-5 h-5 stroke-[2]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Floating Peach Swap Button */}
                <button
                  type="button"
                  onClick={handleSwapRoute}
                  aria-label={s.swapAria}
                  className="absolute -right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-[#f4d7b7] hover:bg-[#efc89e] text-slate-900 shadow-sm flex items-center justify-center transition-transform active:scale-95 z-20"
                >
                  <ArrowUpDown className="w-5 h-5 stroke-[2.2]" />
                </button>
              </div>

              {/* Inline Autocomplete Suggestion Box while typing/focusing */}
              {activeField &&
                (activeField === 'from' ? fromSuggestions : toSuggestions).length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md overflow-hidden divide-y divide-slate-100">
                    {(activeField === 'from' ? fromSuggestions : toSuggestions).map((st) => (
                      <button
                        key={st.name}
                        type="button"
                        onMouseDown={(ev) => {
                          ev.preventDefault();
                          if (activeField === 'from') setFromStation(st.name);
                          else setToStation(st.name);
                          setActiveField(null);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#edf4ee] flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-semibold text-slate-900">{st.name}</span>
                        <div className="flex items-center gap-1">
                          {st.lines?.slice(0, 2).map((ln) => (
                            <span
                              key={ln.lineKey}
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                              style={{ backgroundColor: ln.hex, color: ln.badgeText }}
                            >
                              {ln.lineName.replace(' Line', '')}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

              {routeError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {routeError}
                </div>
              )}

              {/* Primary Pill CTA Button */}
              <button
                type="submit"
                disabled={routeLoading}
                className="w-full py-3.5 rounded-full bg-[#18295c] hover:bg-[#101d45] text-white font-bold text-[15px] shadow-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {routeLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{routeLoading ? s.findingRoute : s.showRoute}</span>
              </button>
            </form>
          )}

          {activeTab === 'route' && routeView === 'result' && (
            <RouteResultView
              routeData={routeResult.routeData}
              connectionData={routeResult.connectionData}
              trainData={routeResult.trainData}
              platformData={routeResult.platformData}
              lang={lang}
              onReportPlatform={handlePlatformReport}
              onChangeSearch={() => setRouteView('search')}
              onOpenAi={() => setActiveTab('chat')}
            />
          )}

          {/* TAB 2: TRAINS & PLATFORM VERIFICATION */}
          {activeTab === 'trains' && (
            <div className="pt-2 space-y-5">
              <form onSubmit={handleSearchTrains} className="space-y-4">
                <div className="bg-white rounded-[22px] border border-slate-200/70 shadow-xs relative">
                  <div className="relative flex">
                    <div
                      aria-hidden="true"
                      className="w-10 flex-shrink-0 flex flex-col items-center justify-between py-7 pl-1"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2b52d8] ring-4 ring-white z-10" />
                      <span className="w-[1.5px] flex-1 bg-slate-300 my-1" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626] ring-4 ring-white z-10" />
                    </div>

                    <div className="flex-1 min-w-0 divide-y divide-slate-200/80 pr-12">
                      <div className="py-3">
                        <label
                          htmlFor="train-from-input"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                        >
                          {s.fromLabel}
                        </label>
                        <input
                          id="train-from-input"
                          name="trainFrom"
                          type="text"
                          required
                          list="rail-city-list"
                          value={trainFrom}
                          onChange={(e) => setTrainFrom(e.target.value)}
                          placeholder={s.fromCityPlaceholder}
                          className="w-full bg-transparent text-[16px] font-bold text-slate-900 focus:outline-none pt-0.5"
                        />
                      </div>

                      <div className="py-3">
                        <label
                          htmlFor="train-to-input"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                        >
                          {s.toLabel}
                        </label>
                        <input
                          id="train-to-input"
                          name="trainTo"
                          type="text"
                          required
                          list="rail-city-list"
                          value={trainTo}
                          onChange={(e) => setTrainTo(e.target.value)}
                          placeholder={s.toCityPlaceholder}
                          className="w-full bg-transparent text-[16px] font-bold text-slate-900 focus:outline-none pt-0.5"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSwapTrains}
                    aria-label={s.swapAria}
                    className="absolute -right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-[#f4d7b7] hover:bg-[#efc89e] text-slate-900 shadow-sm flex items-center justify-center transition-transform active:scale-95 z-20"
                  >
                    <ArrowUpDown className="w-5 h-5 stroke-[2.2]" />
                  </button>
                </div>

                <datalist id="rail-city-list">
                  {railCities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>

                <button
                  type="submit"
                  disabled={trainLoading}
                  className="w-full py-3.5 rounded-full bg-[#18295c] hover:bg-[#101d45] text-white font-bold text-[15px] shadow-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {trainLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{s.findTrains}</span>
                </button>
              </form>

              {trainSearched && !trainLoading && (
                <div className="space-y-3">
                  {trainResults.trainData?.length > 0 ? (
                    <>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 px-1">
                        {s.trainsFound} ({trainResults.trainData.length})
                      </div>
                      {trainResults.trainData.map((t) => (
                        <div
                          key={t.trainNumber}
                          className="bg-white rounded-[20px] border border-slate-200/70 p-4 space-y-1.5 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-slate-900">
                              {t.trainName}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                              #{t.trainNumber}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-700">
                            {t.from} ({t.departure}) → {t.to} ({t.arrival})
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Runs: {t.days.join(', ')}
                          </div>
                        </div>
                      ))}

                      {trainResults.platformData && (
                        <PlatformVerificationCard
                          data={trainResults.platformData}
                          lang={lang}
                          onReport={handlePlatformReport}
                        />
                      )}
                    </>
                  ) : (
                    <div className="bg-white rounded-[20px] border border-slate-200/70 p-4 text-xs text-slate-600 leading-relaxed text-center">
                      {s.noTrainsFound}
                    </div>
                  )}

                  {trainResults.connectionData && (
                    <div className="bg-white rounded-[20px] border border-slate-200/70 p-4 space-y-1.5 shadow-2xs">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {s.railWalkwayTitle}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {trainResults.connectionData.instructions}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ASK AI CHAT (Voice + Bilingual Hindi/English + GPS + Natural Language) */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-full space-y-3">
              <div className="space-y-3 pt-1">
                {messages.map((msg) => {
                  const isBot = msg.role === 'bot';
                  const isSpeaking = speakingId === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[88%] px-4 py-3 rounded-[20px] text-sm leading-relaxed whitespace-pre-wrap shadow-2xs ${
                          isBot
                            ? 'bg-white border border-slate-200/70 text-slate-900 rounded-tl-sm'
                            : 'bg-[#18295c] text-white rounded-tr-sm'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {isBot && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isSpeaking) {
                              window.speechSynthesis?.cancel();
                              setSpeakingId(null);
                            } else {
                              setSpeakingId(msg.id);
                              speakText(msg.text, lang, () => setSpeakingId(null));
                            }
                          }}
                          className="mt-1 ml-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                        >
                          {isSpeaking ? (
                            <>
                              <VolumeX className="w-3 h-3 text-rose-600" />
                              <span>{s.stopSpeak}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3 text-[#18295c]" />
                              <span>{s.speak}</span>
                            </>
                          )}
                        </button>
                      )}

                      {isBot && msg.platformData && (
                        <div className="w-full mt-2">
                          <PlatformVerificationCard
                            data={msg.platformData}
                            lang={lang}
                            onReport={handlePlatformReport}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {messages.length <= 1 && !chatLoading && (
                  <div className="space-y-2 pt-1">
                    {[s.quickMetro, s.quickTrain, s.quickWalk].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendChatMessage(prompt)}
                        className="w-full text-left px-4 py-3 rounded-2xl bg-white border border-slate-200/80 hover:border-[#18295c] text-xs font-semibold text-slate-800 shadow-2xs transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                {chatLoading && (
                  <div className="bg-white border border-slate-200/70 rounded-2xl px-4 py-3 inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                    <Loader2 className="w-4 h-4 animate-spin text-[#18295c]" />
                    <span>{s.thinking}</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input Card */}
              <div className="mt-auto bg-white rounded-[22px] border border-slate-200/80 p-3 space-y-2 shadow-xs">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={useGpsLocation}
                    className="py-2 rounded-xl bg-[#edf4ee] hover:bg-[#dfece1] text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#18295c]" />
                    <span>{s.useLocation}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      isListening
                        ? 'bg-rose-100 text-rose-800 animate-pulse'
                        : 'bg-[#edf4ee] hover:bg-[#dfece1] text-slate-800'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-[#18295c]" />
                    )}
                    <span>{isListening ? s.listening : s.voice}</span>
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage(chatInput);
                  }}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="travel-chat-input" className="visually-hidden">
                    {s.chatPlaceholder}
                  </label>
                  <input
                    id="travel-chat-input"
                    name="chatQuestion"
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={s.chatPlaceholder}
                    disabled={chatLoading}
                    className="flex-1 px-3.5 py-2.5 rounded-full bg-[#edf4ee] text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || chatLoading}
                    aria-label="Send message"
                    className="w-10 h-10 rounded-full bg-[#18295c] hover:bg-[#101d45] disabled:bg-slate-300 text-white flex items-center justify-center flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>

        {/* Native datalist fallback for keyboard station lookup */}
        <datalist id={fromListId}>
          {stations.map((st) => (
            <option key={st.name} value={st.name} />
          ))}
        </datalist>
        <datalist id={toListId}>
          {stations.map((st) => (
            <option key={st.name} value={st.name} />
          ))}
        </datalist>

        {/* ── Bottom Navigation Bar (Matches Uploaded Image 2) ── */}
        {!isViewingRouteResult && (
          <nav
            aria-label="Travel Assistant sections"
            className="bg-white border-t border-slate-200/80 px-2 py-2 grid grid-cols-4 gap-1 flex-shrink-0"
          >
            <Link
              to="/features"
              className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-slate-900"
            >
              <div className="px-4 py-1 rounded-full">
                <Home className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold mt-0.5">{s.navHome}</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveTab('route');
                setRouteView('search');
              }}
              aria-current={activeTab === 'route' ? 'page' : undefined}
              className="flex flex-col items-center justify-center py-1"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  activeTab === 'route' ? 'bg-[#f4d7b7] text-slate-900' : 'text-slate-700'
                }`}
              >
                <GitFork className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-semibold mt-0.5 ${
                  activeTab === 'route' ? 'text-[#c06f2b]' : 'text-slate-700'
                }`}
              >
                {s.navRoute}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('trains')}
              aria-current={activeTab === 'trains' ? 'page' : undefined}
              className="flex flex-col items-center justify-center py-1"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  activeTab === 'trains' ? 'bg-[#f4d7b7] text-slate-900' : 'text-slate-700'
                }`}
              >
                <TrainFront className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-semibold mt-0.5 ${
                  activeTab === 'trains' ? 'text-[#c06f2b]' : 'text-slate-700'
                }`}
              >
                {s.navTrains}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              aria-current={activeTab === 'chat' ? 'page' : undefined}
              className="flex flex-col items-center justify-center py-1"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  activeTab === 'chat' ? 'bg-[#f4d7b7] text-slate-900' : 'text-slate-700'
                }`}
              >
                <MessageCircle className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-semibold mt-0.5 ${
                  activeTab === 'chat' ? 'text-[#c06f2b]' : 'text-slate-700'
                }`}
              >
                {s.navChat}
              </span>
            </button>
          </nav>
        )}
      </div>

      {/* Station Search Picker Modal (<dialog>) */}
      <ModalDialog
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        title={s.pickerTitle}
        subtitle={s.pickerSubtitle}
      >
        <div className="space-y-3">
          <search>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="station-picker-search" className="visually-hidden">
                {s.searchPlaceholder}
              </label>
              <input
                ref={pickerInputRef}
                id="station-picker-search"
                name="stationQuery"
                type="search"
                autoFocus
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder={s.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#18295c]"
              />
              {pickerQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setPickerQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </search>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {pickerMatches.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">{s.noStationsMatch}</div>
            ) : (
              pickerMatches.map((st) => (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => {
                    if (pickerTarget === 'from') setFromStation(st.name);
                    if (pickerTarget === 'to') setToStation(st.name);
                    setPickerTarget(null);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#edf4ee] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    {st.name}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {st.lines?.map((ln) => (
                      <span
                        key={ln.lineKey}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: ln.hex, color: ln.badgeText }}
                      >
                        {ln.lineName.replace(' Line', '')}
                      </span>
                    ))}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
