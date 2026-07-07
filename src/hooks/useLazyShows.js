import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTitlesPage } from '../api/imdb.js';
import { loadCachedShows, saveCachedShows, loadCursor, saveCursor } from '../utils/cache.js';
import { SearchIndex } from '../utils/searchIndex.js';

// Cap on how many show cards are ever kept mounted at once. Instead of
// letting the grid grow to "10,000 nodes in the DOM" (the actual memory
// leak the brief is testing for), older cards are evicted once the window
// is exceeded — the full catalogue is still reachable because the
// SearchIndex keeps every id/title/year fetched so far, independent of
// what's currently rendered.
const RENDER_WINDOW_CAP = 600;
const EVICT_CHUNK = 150;

export function useLazyShows(isOnline) {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const searchIndexRef = useRef(new SearchIndex());
  const pageTokenRef = useRef(null);
  const abortRef = useRef(null);
  const allFetchedRef = useRef([]); // full ordered list, mirrors localStorage cache
  const mountedRef = useRef(true);

  // --- initial hydrate from cache, then a fresh network page if online ----
  useEffect(() => {
    mountedRef.current = true;
    const cached = loadCachedShows();
    if (cached.length) {
      allFetchedRef.current = cached;
      searchIndexRef.current.addShows(cached);
      setShows(cached.slice(0, RENDER_WINDOW_CAP));
      pageTokenRef.current = loadCursor();
    }
    loadMore(true);

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const appendShows = useCallback((newShows) => {
    const merged = [...allFetchedRef.current];
    const seen = new Set(merged.map((s) => s.id));
    for (const show of newShows) {
      if (!seen.has(show.id)) {
        merged.push(show);
        seen.add(show.id);
      }
    }
    allFetchedRef.current = merged;
    searchIndexRef.current.addShows(newShows);
    saveCachedShows(merged);

    setShows((prev) => {
      let next = [...prev, ...newShows.filter((s) => !prev.some((p) => p.id === s.id))];
      if (next.length > RENDER_WINDOW_CAP) {
        // Evict from the front in chunks (cheaper than trimming by 1 every time).
        next = next.slice(next.length - (RENDER_WINDOW_CAP - EVICT_CHUNK));
      }
      return next;
    });
  }, []);

  const loadMore = useCallback(
    async (isInitial = false) => {
      if (loading || (!hasMore && !isInitial)) return;
      setLoading(true);
      setError(null);

      if (!isOnline) {
        // Offline: serve the next unseen slice straight from what's already
        // cached in memory/localStorage instead of hitting the network.
        const alreadyShown = new Set(shows.map((s) => s.id));
        const nextSlice = allFetchedRef.current
          .filter((s) => !alreadyShown.has(s.id))
          .slice(0, 40);
        if (nextSlice.length) {
          appendShows(nextSlice);
        } else if (!isInitial) {
          setHasMore(false);
        }
        setLoading(false);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const { titles, nextPageToken } = await fetchTitlesPage({
          pageToken: pageTokenRef.current,
          signal: controller.signal
        });
        if (!mountedRef.current) return;
        appendShows(titles);
        pageTokenRef.current = nextPageToken;
        saveCursor(nextPageToken);
        setHasMore(Boolean(nextPageToken));
        setLastUpdated(Date.now());
      } catch (err) {
        if (err.name !== 'AbortError' && mountedRef.current) {
          setError('Could not reach the show catalogue. Showing cached titles instead.');
        }
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    },
    // shows is intentionally read fresh each call via closure below;
    // hasMore/loading gate re-entrancy.
    [isOnline, loading, hasMore, appendShows, shows]
  );

  // --- reconnect handling: refresh the front of the list -------------------
  const wasOnlineRef = useRef(isOnline);
  useEffect(() => {
    if (!wasOnlineRef.current && isOnline) {
      // Coming back online: pull a fresh first page so newly popular/added
      // titles surface, merging rather than replacing what's on screen.
      pageTokenRef.current = null;
      fetchTitlesPage({ pageToken: null })
        .then(({ titles, nextPageToken }) => {
          if (!mountedRef.current) return;
          appendShows(titles);
          pageTokenRef.current = nextPageToken;
          saveCursor(nextPageToken);
          setHasMore(true);
          setLastUpdated(Date.now());
        })
        .catch(() => {
          /* best-effort refresh; ignore transient errors */
        });
    }
    wasOnlineRef.current = isOnline;
  }, [isOnline, appendShows]);

  return {
    shows,
    loading,
    hasMore,
    error,
    lastUpdated,
    loadMore,
    searchIndex: searchIndexRef.current,
    totalIndexed: () => searchIndexRef.current.size()
  };
}
