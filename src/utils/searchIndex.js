// SearchIndex — a hash-map–backed index over the shows the app has loaded
// so far. Three maps give O(1)-ish lookup by id and by year, and a nested
// map (a trie built from JS Maps, i.e. a "map of maps") gives prefix
// autocomplete over titles without ever scanning the full list.
//
//   byId     : Map<id, show>
//   byYear   : Map<year, Set<id>>
//   titleTrie: Map<char, node> nested maps, each node optionally holding a
//              Set<id> of shows whose (lowercased) title starts at that
//              point in the trie.
//
// All three are updated incrementally in addShows(), so the index stays in
// sync as lazy-loaded pages stream in — no rebuild from scratch on every
// fetch.

export class SearchIndex {
  constructor() {
    this.byId = new Map();
    this.byYear = new Map();
    this.titleTrie = new Map();
  }

  addShows(shows) {
    for (const show of shows) {
      if (this.byId.has(show.id)) continue; // dedupe
      this.byId.set(show.id, show);

      if (show.year) {
        if (!this.byYear.has(show.year)) this.byYear.set(show.year, new Set());
        this.byYear.get(show.year).add(show.id);
      }

      this._insertIntoTrie(show.title.toLowerCase(), show.id);
    }
  }

  _insertIntoTrie(title, id) {
    let node = this.titleTrie;
    for (const char of title) {
      if (!node.has(char)) node.set(char, { next: new Map(), ids: new Set() });
      const entry = node.get(char);
      entry.ids.add(id);
      node = entry.next;
    }
  }

  // Returns up to `limit` shows whose title starts with `prefix`.
  autocomplete(prefix, limit = 8) {
    const p = prefix.trim().toLowerCase();
    if (!p) return [];
    let node = this.titleTrie;
    let entry = null;
    for (const char of p) {
      entry = node.get(char);
      if (!entry) return [];
      node = entry.next;
    }
    return Array.from(entry.ids)
      .slice(0, limit)
      .map((id) => this.byId.get(id))
      .filter(Boolean);
  }

  // General search across id, title (substring, not just prefix) and year.
  search(query, limit = 40) {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    // Exact id hit (IMDb ids look like "tt1234567").
    if (this.byId.has(query.trim())) {
      return [this.byId.get(query.trim())];
    }

    // Numeric query -> treat as a release year lookup first.
    if (/^\d{4}$/.test(q) && this.byYear.has(Number(q))) {
      const ids = Array.from(this.byYear.get(Number(q))).slice(0, limit);
      return ids.map((id) => this.byId.get(id)).filter(Boolean);
    }

    // Fallback: substring match over titles (bounded by index size, which
    // in turn is bounded by the lazy-loading window, so this stays cheap).
    const results = [];
    for (const show of this.byId.values()) {
      if (show.title.toLowerCase().includes(q) || String(show.year || '').includes(q)) {
        results.push(show);
        if (results.length >= limit) break;
      }
    }
    return results;
  }

  size() {
    return this.byId.size;
  }
}
