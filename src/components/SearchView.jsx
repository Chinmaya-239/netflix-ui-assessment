import React, { useEffect, useMemo, useRef, useState } from 'react';
import ShowCard from './ShowCard.jsx';

export default function SearchView({ searchIndex, onOpen, isSaved }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);

  // Debounced so every keystroke doesn't re-scan the index; the timer is
  // cleared on each change and on unmount.
  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setSuggestions([]);
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      setSuggestions(searchIndex.autocomplete(query, 6));
      setResults(searchIndex.search(query, 60));
    }, 150);
    return () => clearTimeout(debounceRef.current);
  }, [query, searchIndex]);

  // Close the suggestion dropdown on outside click.
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const helperText = useMemo(() => {
    if (!query.trim()) return 'Search by title, IMDb ID (e.g. tt0944947), or release year.';
    return `${results.length} match${results.length === 1 ? '' : 'es'} for "${query}"`;
  }, [query, results]);

  return (
    <section style={{ padding: '32px', maxWidth: 900, margin: '0 auto' }}>
      <div ref={containerRef} style={{ position: 'relative', marginBottom: 8 }}>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search shows, movies, ids, years…"
          style={styles.input}
          autoFocus
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul style={styles.suggestions}>
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  style={styles.suggestionItem}
                  onClick={() => {
                    setQuery(s.title);
                    setShowSuggestions(false);
                    onOpen(s);
                  }}
                >
                  <span>{s.title}</span>
                  <span style={styles.suggestionYear}>{s.year || ''}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p style={styles.helper}>{helperText}</p>

      <div style={styles.grid}>
        {results.map((show) => (
          <ShowCard key={show.id} show={show} onOpen={onOpen} isSaved={isSaved(show.id)} />
        ))}
      </div>
      {query.trim() && results.length === 0 && (
        <p style={styles.helper}>No titles indexed yet match that search — keep scrolling Home to index more, or try again once you're online.</p>
      )}
    </section>
  );
}

const styles = {
  input: {
    width: '100%',
    padding: '14px 18px',
    fontSize: 16,
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    color: 'var(--text)',
    fontFamily: 'var(--font-body)'
  },
  suggestions: {
    position: 'absolute',
    top: '110%',
    left: 0,
    right: 0,
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    listStyle: 'none',
    margin: 0,
    padding: 6,
    zIndex: 30,
    boxShadow: 'var(--shadow)',
    animation: 'slide-down 160ms ease both'
  },
  suggestionItem: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    background: 'none',
    border: 'none',
    color: 'var(--text)',
    padding: '10px 12px',
    borderRadius: 6,
    fontSize: 14,
    textAlign: 'left'
  },
  suggestionYear: { color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 },
  helper: { fontSize: 13, color: 'var(--text-muted)', margin: '14px 0 24px', fontFamily: 'var(--font-mono)' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: 18
  }
};
