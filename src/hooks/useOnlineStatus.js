import { useEffect, useState, useCallback } from 'react';

// Tracks the browser's real connectivity via the online/offline events, and
// also exposes a manual override so the "random online/offline" behaviour
// called for in the brief can be demoed without physically pulling the
// network cable — click the status pill in the top bar to flip it.
export function useOnlineStatus() {
  const [browserOnline, setBrowserOnline] = useState(navigator.onLine);
  const [override, setOverride] = useState(null); // null | true | false

  useEffect(() => {
    const goOnline = () => setBrowserOnline(true);
    const goOffline = () => setBrowserOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    // Cleanup — required so remounts (e.g. during HMR) don't stack listeners.
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const isOnline = override === null ? browserOnline : override;

  const toggleSimulatedStatus = useCallback(() => {
    setOverride((prev) => (prev === null ? !browserOnline : !prev));
  }, [browserOnline]);

  const clearSimulation = useCallback(() => setOverride(null), []);

  return { isOnline, toggleSimulatedStatus, clearSimulation, isSimulated: override !== null };
}
