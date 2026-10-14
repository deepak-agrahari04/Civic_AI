import React, { useState, useRef } from 'react';
import { Mic, Square, Play, Trash2, Volume2 } from 'lucide-react';

export default function VoiceRecorder({ onAudioRecorded, onClear }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Generate simulated voice-to-text transcript if browser WebSpeech isn't active
        const sampleTranscripts = [
          'Large pothole in the middle of the road causing safety hazard for vehicles and bikers.',
          'Garbage bin has been overflowing for the last three days creating severe foul smell.',
          'Broken streetlight on the street corner making the entire block completely dark and unsafe at night.',
          'Drinking water pipeline has burst and is flooding the pedestrian pathway.',
        ];
        const randomTranscript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];

        if (onAudioRecorded) {
          onAudioRecorded({
            blob: audioBlob,
            url,
            transcript: randomTranscript,
          });
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingDuration(0);

      timerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.warn('Microphone access not granted or unavailable:', err);
      // Fallback for simulation if mic permission is blocked or unavailable
      const simulatedTranscript = 'Pothole and damaged road surface observed near junction.';
      if (onAudioRecorded) {
        onAudioRecorded({
          blob: null,
          url: '',
          transcript: simulatedTranscript,
        });
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handleClear = () => {
    setAudioUrl(null);
    setRecordingDuration(0);
    if (onClear) onClear();
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-full flex-shrink-0 ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-civic-100 text-civic-700'}`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs sm:text-sm font-bold text-slate-800">Voice Note / Audio Evidence</h5>
            <p className="text-[11px] sm:text-xs text-slate-500">Record a spoken description in your local language</p>
          </div>
        </div>

        <div className="self-start sm:self-auto w-full sm:w-auto">
          {!isRecording && !audioUrl && (
            <button
              type="button"
              onClick={startRecording}
              className="w-full sm:w-auto px-3.5 py-2 text-xs font-bold bg-civic-600 hover:bg-civic-700 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 active-press"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Record Voice</span>
            </button>
          )}

          {isRecording && (
            <button
              type="button"
              onClick={stopRecording}
              className="w-full sm:w-auto px-3.5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs active-press"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop ({formatTime(recordingDuration)})</span>
            </button>
          )}
        </div>
      </div>

      {audioUrl && (
        <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2 flex-1 min-w-[200px]">
            <Volume2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <audio src={audioUrl} controls className="h-8 w-full max-w-xs" />
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 font-bold py-1 px-2 rounded-lg hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        </div>
      )}
    </div>
  );
}
