import React, { useEffect, useRef, useState } from 'react';

export default function VoiceRecorder({ recording, onAudioRecorded, onClear }) {
  const recorder = useRef(null);
  const mounted = useRef(false);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current?.state === 'recording') recorder.current.stop();
    };
  }, []);

  useEffect(() => {
    const preview = recording ? URL.createObjectURL(recording) : '';
    setUrl(preview);
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [recording]);

  const start = async () => {
    setBusy(true);
    setError('');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const media = new MediaRecorder(stream);
      recorder.current = media;
      const chunks = [];
      let bytes = 0;
      media.ondataavailable = ({ data }) => {
        bytes += data.size;
        if (bytes <= 8 * 1024 * 1024) chunks.push(data);
        else if (media.state === 'recording') media.stop();
      };
      media.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (!mounted.current) return;
        setActive(false);
        if (bytes > 8 * 1024 * 1024 || !bytes) {
          setError('Please record a shorter voice note and try again.');
          return;
        }
        onAudioRecorded(new Blob(chunks, { type: media.mimeType }));
      };
      media.start(1000);
      setActive(true);
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (mounted.current) setError('Could not record audio. Check microphone access or type your description.');
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
      <p className="text-sm font-bold">Voice note</p>
      <p className="text-xs text-slate-600">Attach a recording and type a description below for analysis.</p>
      {url && <audio controls src={url} className="w-full" />}
      <button type="button" disabled={busy} className="text-sm font-semibold text-civic-700"
        onClick={active ? () => recorder.current.stop() : recording ? onClear : start}>
        {active ? 'Stop recording' : recording ? 'Remove recording' : 'Record voice note'}
      </button>
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
