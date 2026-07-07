import React, { useCallback } from 'react';
import ShowCard from './ShowCard.jsx';
import { useInfiniteScrollSentinel } from '../hooks/useInfiniteScrollSentinel.js';

export default function ShowGrid({ shows, loading, hasMore, onLoadMore, onOpen, isSaved, totalIndexed }) {
  // useCallback keeps the sentinel's IntersectionObserver from being torn
  // down and recreated on every render (it only changes if onLoadMore does).
  const handleIntersect = useCallback(() => {
    onLoadMore();
  }, [onLoadMore]);

  const sentinelRef = useInfiniteScrollSentinel(handleIntersect, { enabled: hasMore && !loading });

  return (
    <section style={{ padding: '0 32px 60px' }}>
      <div style={styles.sectionHeader}>
        <h2 style={styles.heading}>All shows &amp; movies</h2>
        <span style={styles.count}>{totalIndexed().toLocaleString()} titles indexed so far</span>
      </div>
      <div style={styles.grid}>
        {shows.map((show) => (
          <ShowCard key={show.id} show={show} onOpen={onOpen} isSaved={isSaved(show.id)} />
        ))}
        {loading &&
          Array.from({ length: 12 }).map((_, i) => <div key={`skeleton-${i}`} className="skeleton-card" />)}
      </div>
      <div ref={sentinelRef} style={{ height: 1 }} aria-hidden="true" />
      {!hasMore && !loading && <p style={styles.endMessage}>You've reached the end of the current catalogue.</p>}
    </section>
  );
}

const styles = {
  sectionHeader: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  heading: { fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 1, margin: 0 },
  count: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: 18
  },
  endMessage: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: 13,
    marginTop: 32,
    fontFamily: 'var(--font-mono)'
  }
};
