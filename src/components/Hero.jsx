import React from 'react';

export default function Hero({ show, onOpen, onToggleWatchlist, isSaved }) {
  if (!show) {
    return <div style={{ ...styles.hero, background: 'var(--bg-raised)' }} />;
  }

  return (
    <div style={styles.hero}>
      <div className="film-strip" style={{ position: 'absolute', top: 0, left: 0 }} />
      <img className="hero-backdrop" src={show.posterUrl} alt="" aria-hidden="true" style={styles.bgImage} />
      <div style={styles.scrim} />
      <div style={styles.content}>
        <span style={styles.eyebrow}>Today's top show</span>
        <h1 style={styles.title}>{show.title}</h1>
        <div style={styles.meta}>
          {show.year && <span>{show.year}</span>}
          {show.rating && <span>★ {show.rating.toFixed(1)}</span>}
          {show.genres?.length > 0 && <span>{show.genres.slice(0, 3).join(' · ')}</span>}
        </div>
        {show.plot && <p style={styles.plot}>{show.plot.slice(0, 220)}{show.plot.length > 220 ? '…' : ''}</p>}
        <div style={styles.actions}>
          <button className="icon-btn primary" onClick={() => onOpen(show)}>
            View details
          </button>
          <button className="icon-btn" onClick={() => onToggleWatchlist(show)}>
            {isSaved ? '✓ In watchlist' : '+ Add to watchlist'}
          </button>
        </div>
      </div>
      <div className="film-strip" style={{ position: 'absolute', bottom: 0, left: 0 }} />
    </div>
  );
}

const styles = {
  hero: {
    position: 'relative',
    height: 420,
    margin: '0 32px 40px',
    borderRadius: 12,
    overflow: 'hidden',
    border: '1px solid var(--border)',
    animation: 'view-fade-in 400ms ease both'
  },
  bgImage: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    filter: 'saturate(0.9) brightness(0.55)'
  },
  scrim: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(90deg, rgba(11,14,20,0.95) 20%, rgba(11,14,20,0.2) 80%)'
  },
  content: {
    position: 'relative',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '0 48px',
    maxWidth: 560
  },
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: 'var(--accent)',
    letterSpacing: 1.5,
    marginBottom: 10
  },
  title: { fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 1, margin: '0 0 14px', letterSpacing: 1 },
  meta: {
    display: 'flex',
    gap: 14,
    fontFamily: 'var(--font-mono)',
    fontSize: 13,
    color: 'var(--text-muted)',
    marginBottom: 14
  },
  plot: { fontSize: 14, lineHeight: 1.5, color: 'var(--text-muted)', marginBottom: 22 },
  actions: { display: 'flex', gap: 12 }
};
