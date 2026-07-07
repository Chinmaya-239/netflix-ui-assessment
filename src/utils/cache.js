// Small persistence layer so the app has "full API access" while offline.
// Every page fetched while online is written here; while offline, reads
// fall back to this cache instead of hitting the network.
//
// Capped at MAX_CACHED_SHOWS so localStorage never grows unbounded — this
// is the offline-storage equivalent of the memory-leak guard used for the
// in-memory rendered list (see hooks/useLazyShows.js).

const SHOWS_KEY = 'reelfeed:cached-shows:v1';
const CURSOR_KEY = 'reelfeed:cursor:v1';
const MAX_CACHED_SHOWS = 2000;

export function loadCachedShows() {
  try {
    const raw = localStorage.getItem(SHOWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCachedShows(showsArray) {
  try {
    const trimmed = showsArray.slice(0, MAX_CACHED_SHOWS);
    localStorage.setItem(SHOWS_KEY, JSON.stringify(trimmed));
  } catch (err) {
    // Quota exceeded or private-browsing restrictions — cache is best-effort.
    console.warn('[cache] could not persist shows:', err.message);
  }
}

export function loadCursor() {
  return localStorage.getItem(CURSOR_KEY) || null;
}

export function saveCursor(token) {
  if (token) {
    localStorage.setItem(CURSOR_KEY, token);
  } else {
    localStorage.removeItem(CURSOR_KEY);
  }
}

// --- Per-user watch history / watchlist -----------------------------------
// Keyed by uid so switching accounts on the same device doesn't leak data.

function userKey(uid, name) {
  return `reelfeed:${name}:${uid}`;
}

export function loadUserList(uid, name) {
  try {
    const raw = localStorage.getItem(userKey(uid, name));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveUserList(uid, name, list) {
  localStorage.setItem(userKey(uid, name), JSON.stringify(list));
}
