import React, { useCallback, useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import { useLazyShows } from './hooks/useLazyShows.js';
import { useUserLists } from './hooks/useUserLists.js';
import { signOutUser } from './firebase.js';

import AuthScreen from './components/AuthScreen.jsx';
import TopBar from './components/TopBar.jsx';
import ConnectivityToast from './components/ConnectivityToast.jsx';
import HomeView from './components/HomeView.jsx';
import SearchView from './components/SearchView.jsx';
import ProfileView from './components/ProfileView.jsx';
import ShowModal from './components/ShowModal.jsx';

export default function App() {
  const { user, authReady } = useAuth();
  const { isOnline, isSimulated, toggleSimulatedStatus } = useOnlineStatus();
  const { shows, loading, hasMore, loadMore, searchIndex, totalIndexed, lastUpdated } = useLazyShows(isOnline);
  const { watchlist, history, toggleWatchlist, markWatched, isInWatchlist } = useUserLists(user?.uid);

  const [view, setView] = useState('home');
  const [activeShow, setActiveShow] = useState(null);

  const openShow = useCallback((show) => setActiveShow(show), []);
  const closeShow = useCallback(() => setActiveShow(null), []);

  if (!authReady) {
    return <div style={{ minHeight: '100vh', background: 'var(--bg)' }} />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="app-shell">
      <TopBar
        view={view}
        onNavigate={setView}
        isOnline={isOnline}
        isSimulated={isSimulated}
        onToggleStatus={toggleSimulatedStatus}
        displayName={user.displayName || user.email}
      />
      <ConnectivityToast isOnline={isOnline} lastUpdated={lastUpdated} />

      {view === 'home' && (
        <HomeView
          shows={shows}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onOpen={openShow}
          isSaved={isInWatchlist}
          onToggleWatchlist={toggleWatchlist}
          totalIndexed={totalIndexed}
        />
      )}

      {view === 'search' && (
        <div className="view-container">
          <SearchView searchIndex={searchIndex} onOpen={openShow} isSaved={isInWatchlist} />
        </div>
      )}

      {view === 'profile' && (
        <div className="view-container">
          <ProfileView
            user={user}
            watchlist={watchlist}
            history={history}
            onOpen={openShow}
            isSaved={isInWatchlist}
            onSignOut={() => {
              signOutUser();
              setView('home');
            }}
          />
        </div>
      )}

      {activeShow && (
        <ShowModal
          show={activeShow}
          onClose={closeShow}
          onToggleWatchlist={toggleWatchlist}
          onMarkWatched={(show) => {
            markWatched(show);
            closeShow();
          }}
          isSaved={isInWatchlist(activeShow.id)}
        />
      )}
    </div>
  );
}
