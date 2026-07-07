import React from 'react';

// React.memo + a custom comparator keeps this from re-rendering when
// unrelated state elsewhere in the grid changes (e.g. another card's
// watchlist toggle) — the biggest source of "unnecessary re-renders" in a
// list this size.
function ShowCardBase({ show, onOpen, isSaved }) {
  return (
    <button className="show-card" onClick={() => onOpen(show)} style={styles.card}>
      <div style={styles.posterWrap}>
        {show.posterUrl ? (
          <img
            className="poster"
            src={show.posterUrl}
            alt={show.title}
            loading="lazy"
            decoding="async"
            style={styles.poster}
          />
        ) : (
          <div style={styles.posterFallback}>{show.title.slice(0, 1)}</div>
        )}
        {isSaved && <span style={styles.savedBadge}>Saved</span>}
        <div style={styles.overlay}>
          <span style={styles.year}>{show.year || '—'}</span>
          {show.rating && <span style={styles.rating}>★ {show.rating.toFixed(1)}</span>}
        </div>
      </div>
      <div style={styles.title}>{show.title}</div>
    </button>
  );
}

const styles = {
  card: {
    background: 'none',
    border: 'none',
    padding: 0,
    textAlign: 'left',
    width: '100%',
    color: 'var(--text)',
    transition: 'transform 180ms ease'
  },
  posterWrap: {
    position: 'relative',
    borderRadius: 'var(--radius)',
    overflow: 'hidden',
    aspectRatio: '2 / 3',
    background: 'var(--surface)',
    border: '1px solid var(--border)'
  },
  poster: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  posterFallback: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontSize: 48,
    color: 'var(--text-muted)'
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 8px',
    background: 'linear-gradient(0deg, rgba(0,0,0,0.75), transparent)',
    fontFamily: 'var(--font-mono)',
    fontSize: 11
  },
  year: { color: 'var(--text-muted)' },
  rating: { color: 'var(--accent)' },
  savedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    background: 'var(--teal)',
    color: 'var(--bg)',
    fontSize: 10,
    fontWeight: 700,
    padding: '2px 6px',
    borderRadius: 4
  },
  title: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  }
};

function areEqual(prev, next) {
  return prev.show.id === next.show.id && prev.isSaved === next.isSaved;
}

export default React.memo(ShowCardBase, areEqual);
