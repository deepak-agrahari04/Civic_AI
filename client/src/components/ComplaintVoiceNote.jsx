import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function ComplaintVoiceNote({ complaintId }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let preview;
    setUrl('');
    setError(false);
    api.get('/complaints/' + complaintId + '/voice', { responseType: 'blob', signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        preview = URL.createObjectURL(data);
        setUrl(preview);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => {
      controller.abort();
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [complaintId]);

  if (error) return <p role="alert">Could not load the voice note.</p>;
  return url ? <audio controls src={url} aria-label="Citizen voice note" /> : <p>Loading voice note?</p>;
}
