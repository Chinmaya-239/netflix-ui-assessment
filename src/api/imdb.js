// Thin wrapper around the free imdbapi.dev REST API.
// Docs / OpenAPI: https://imdbapi.dev/imdbapi.swagger.yaml
// Base host: https://api.imdbapi.dev
//
// Key endpoints used:
//   GET /titles?types=TV_SERIES&pageToken=...   -> { titles: [...], nextPageToken }
//   GET /search/titles?query=...&limit=...      -> { titles: [...] }
//   GET /titles/{id}                            -> single title
//
// The API caps each page at 50 items, so "10,000 shows" is reached by
// walking the pageToken cursor as the user scrolls (see useLazyShows), not
// by ever holding 10k items in the DOM at once.

const BASE_URL = 'https://api.imdbapi.dev';
const PAGE_SIZE = 50;

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { signal } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, { signal });
  if (!res.ok) {
    throw new ApiError(`imdbapi.dev request failed (${res.status})`, res.status);
  }
  return res.json();
}

// Normalizes whatever shape the API returns into a flat object the rest of
// the app can rely on, so a future API field-name change only touches this
// one function.
function normalizeTitle(raw) {
  const image = raw.primaryImage || raw.image || {};
  return {
    id: raw.id || raw.imdb_id,
    title: raw.primaryTitle || raw.title || raw.originalTitle || 'Untitled',
    year: raw.startYear || raw.year || null,
    endYear: raw.endYear || null,
    type: raw.type || raw.titleType || 'TV_SERIES',
    genres: raw.genres || raw.genre || [],
    rating: raw?.rating?.aggregateRating ?? raw.rating ?? null,
    voteCount: raw?.rating?.voteCount ?? raw.voteCount ?? null,
    plot: raw.plot || raw.plotSummary || raw.plot_summary || '',
    posterUrl: image.url || raw.posterUrl || null,
    posterWidth: image.width || 300,
    posterHeight: image.height || 445
  };
}

export async function fetchTitlesPage({ pageToken, types = ['TV_SERIES', 'MOVIE'], signal } = {}) {
  const params = new URLSearchParams();
  types.forEach((t) => params.append('types', t));
  params.set('sortBy', 'SORT_BY_POPULARITY');
  if (pageToken) params.set('pageToken', pageToken);

  const data = await request(`/titles?${params.toString()}`, { signal });
  const titles = (data.titles || []).map(normalizeTitle).filter((t) => t.id);
  return {
    titles,
    nextPageToken: data.nextPageToken || null
  };
}

export async function searchTitles(query, { limit = 20, signal } = {}) {
  if (!query || !query.trim()) return [];
  const params = new URLSearchParams({ query: query.trim(), limit: String(limit) });
  const data = await request(`/search/titles?${params.toString()}`, { signal });
  return (data.titles || []).map(normalizeTitle).filter((t) => t.id);
}

export async function fetchTitleById(id, { signal } = {}) {
  const data = await request(`/titles/${id}`, { signal });
  return normalizeTitle(data);
}

export { PAGE_SIZE, ApiError };
