import React from 'react';
import Hero from './Hero.jsx';
import ShowGrid from './ShowGrid.jsx';

export default function HomeView({ shows, loading, hasMore, onLoadMore, onOpen, isSaved, onToggleWatchlist, totalIndexed }) {
  const topShow = shows[0];

  return (
    <div className="view-container">
      <Hero show={topShow} onOpen={onOpen} onToggleWatchlist={onToggleWatchlist} isSaved={topShow ? isSaved(topShow.id) : false} />
      <ShowGrid
        shows={shows}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={onLoadMore}
        onOpen={onOpen}
        isSaved={isSaved}
        totalIndexed={totalIndexed}
      />
    </div>
  );
}
