import React, { useState } from 'react';
import ShowCard from './ShowCard.jsx';

export default function ProfileView({ user, watchlist, history, onOpen, isSaved, onSignOut }) {
  const [tab, setTab] = useState('watchlist');
  const list = tab === 'watchlist' ? watchlist : history;

  return (
    <section style={{ padding: 32, maxWidth: 1100, margin: '0 auto' }}>
      <div style={styles.header}>
        <div style={styles.avatar}>{(user?.displayName || user?.email || '?').slice(0, 1).toUpperCase()}</div>
        <div>
          <h1 style={styles.name}>{user?.displayName || 'Your profile'}</h1>
          <p style={styles.email}>{user?.email}</p>
        </div>
        <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={onSignOut}>
          Sign out
        </button>
      </div>

      <div style={styles.tabs}>
        <TabButton label={`Watchlist (${watchlist.length})`} active={tab === 'watchlist'} onClick={() => setTab('watchlist')} />
        <TabButton label={`Watch history (${history.length})`} active={tab === 'history'} onClick={() => setTab('history')} />
      </div>

      {list.length === 0 ? (
        <p style={styles.empty}>
          {tab === 'watchlist'
            ? "Nothing saved yet — add shows from Home or a show's detail view."
            : "You haven't marked anything as watched yet."}
        </p>
      ) : (
        <div style={styles.grid}>
          {list.map((show) => (
            <ShowCard key={show.id} show={show} onOpen={onOpen} isSaved={isSaved(show.id)} />
          ))}
        </div>
      )}
    </section>
  );
}

function TabButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...styles.tabButton,
        color: active ? 'var(--accent)' : 'var(--text-muted)',
        borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent'
      }}
    >
      {label}
    </button>
  );
}

const styles = {
  header: { display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    background: 'var(--accent)',
    color: '#1a1200',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontSize: 26
  },
  name: { fontFamily: 'var(--font-display)', fontSize: 28, margin: 0, letterSpacing: 0.5 },
  email: { margin: 0, fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
  tabs: { display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 24 },
  tabButton: { background: 'none', border: 'none', padding: '8px 2px', fontSize: 14, fontWeight: 600 },
  empty: { color: 'var(--text-muted)', fontSize: 14 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 18 }
};
