import React, { useEffect, useRef, useState } from 'react';

// Shows a brief toast whenever connectivity flips, and again when the
// reconnect-triggered refresh in useLazyShows finishes (lastUpdated changes
// while already online). Cleans up its own timers so nothing lingers after
// unmount or after rapid on/off toggling in the demo status pill.
export default function ConnectivityToast({ isOnline, lastUpdated }) {
  const [message, setMessage] = useState(null);
  const prevOnline = useRef(isOnline);
  const prevUpdated = useRef(lastUpdated);
  const timerRef = useRef(null);

  useEffect(() => {
    if (prevOnline.current !== isOnline) {
      setMessage(isOnline ? 'Back online — refreshing the catalogue…' : "You're offline — showing cached titles.");
      prevOnline.current = isOnline;
    }
  }, [isOnline]);

  useEffect(() => {
    if (isOnline && prevUpdated.current !== lastUpdated && prevUpdated.current !== null) {
      setMessage('Catalogue updated with the latest titles.');
    }
    prevUpdated.current = lastUpdated;
  }, [lastUpdated, isOnline]);

  useEffect(() => {
    if (!message) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMessage(null), 3200);
    return () => clearTimeout(timerRef.current);
  }, [message]);

  if (!message) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 74,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '10px 18px',
        fontSize: 13,
        color: 'var(--text)',
        boxShadow: 'var(--shadow)',
        zIndex: 50,
        animation: 'slide-down 220ms ease both'
      }}
    >
      {message}
    </div>
  );
}
