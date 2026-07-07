import React, { useEffect } from 'react';

export default function ShowModal({ show, onClose, onToggleWatchlist, onMarkWatched, isSaved }) {
  // Close on Escape; listener is removed on unmount/close so it never stacks.
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!show) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={styles.card} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} style={styles.closeBtn} aria-label="Close">
          ✕
        </button>
        <div style={styles.body}>
          <div style={styles.posterCol}>
            {show.posterUrl ? (
              <img src={show.posterUrl} alt={show.title} style={styles.poster} />
            ) : (
              <div style={{ ...styles.poster, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {show.title.slice(0, 1)}
              </div>
            )}
          </div>
          <div style={styles.infoCol}>
            <h2 style={styles.title}>{show.title}</h2>
            <div style={styles.meta}>
              {show.year && <span>{show.year}{show.endYear ? `–${show.endYear}` : ''}</span>}
              {show.rating && <span>★ {show.rating.toFixed(1)} ({show.voteCount?.toLocaleString() || 0} votes)</span>}
              <span>{show.type.replace('_', ' ')}</span>
            </div>
            {show.genres?.length > 0 && <div style={styles.genres}>{show.genres.join(' · ')}</div>}
            <p style={styles.plot}>{show.plot || 'No synopsis available for this title yet.'}</p>
            <div style={styles.idRow}>ID: {show.id}</div>
            <div style={styles.actions}>
              <button className="icon-btn primary" onClick={() => onMarkWatched(show)}>
                Mark as watched
              </button>
              <button className="icon-btn" onClick={() => onToggleWatchlist(show)}>
                {isSaved ? '✓ In watchlist' : '+ Add to watchlist'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    maxWidth: 720,
    width: '92%',
    maxHeight: '86vh',
    overflowY: 'auto',
    position: 'relative',
    boxShadow: 'var(--shadow)'
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    borderRadius: '50%',
    width: 32,
    height: 32,
    zIndex: 2
  },
  body: { display: 'flex', gap: 24, padding: 28 },
  posterCol: { flex: '0 0 200px' },
  poster: { width: '100%', borderRadius: 8, aspectRatio: '2 / 3', objectFit: 'cover', background: 'var(--surface)' },
  infoCol: { flex: 1, minWidth: 0 },
  title: { fontFamily: 'var(--font-display)', fontSize: 34, margin: '0 0 10px', letterSpacing: 0.5 },
  meta: {
    display: 'flex',
    gap: 14,
    flexWrap: 'wrap',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: 'var(--text-muted)',
    marginBottom: 8
  },
  genres: { fontSize: 13, color: 'var(--accent)', marginBottom: 12 },
  plot: { fontSize: 14, lineHeight: 1.6, color: 'var(--text)', marginBottom: 16 },
  idRow: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginBottom: 18 },
  actions: { display: 'flex', gap: 12, flexWrap: 'wrap' }
};
