import { useCallback, useEffect, useState } from 'react';
import { loadUserList, saveUserList } from '../utils/cache.js';

export function useUserLists(uid) {
  const [watchlist, setWatchlist] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!uid) {
      setWatchlist([]);
      setHistory([]);
      return;
    }
    setWatchlist(loadUserList(uid, 'watchlist'));
    setHistory(loadUserList(uid, 'history'));
  }, [uid]);

  const toggleWatchlist = useCallback(
    (show) => {
      if (!uid) return;
      setWatchlist((prev) => {
        const exists = prev.some((s) => s.id === show.id);
        const next = exists ? prev.filter((s) => s.id !== show.id) : [show, ...prev];
        saveUserList(uid, 'watchlist', next);
        return next;
      });
    },
    [uid]
  );

  const markWatched = useCallback(
    (show) => {
      if (!uid) return;
      setHistory((prev) => {
        const next = [show, ...prev.filter((s) => s.id !== show.id)].slice(0, 200);
        saveUserList(uid, 'history', next);
        return next;
      });
    },
    [uid]
  );

  const isInWatchlist = useCallback((id) => watchlist.some((s) => s.id === id), [watchlist]);

  return { watchlist, history, toggleWatchlist, markWatched, isInWatchlist };
}
