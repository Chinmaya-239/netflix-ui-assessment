import React from 'react';

export default function TopBar({ view, onNavigate, isOnline, isSimulated, onToggleStatus, displayName }) {
  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <span style={styles.logo}>REEL•FEED</span>
        <nav style={styles.nav}>
          <NavButton label="Home" active={view === 'home'} onClick={() => onNavigate('home')} />
          <NavButton label="Search" active={view === 'search'} onClick={() => onNavigate('search')} />
          <NavButton label="Profile" active={view === 'profile'} onClick={() => onNavigate('profile')} />
        </nav>
      </div>
      <div style={styles.right}>
        <button
          onClick={onToggleStatus}
          title={isSimulated ? 'Click to clear simulated status' : 'Click to simulate a connectivity change'}
          style={{
            ...styles.statusPill,
            borderColor: isOnline ? 'var(--teal)' : 'var(--danger)',
            color: isOnline ? 'var(--teal)' : 'var(--danger)'
          }}
        >
          <span
            style={{
              ...styles.dot,
              background: isOnline ? 'var(--teal)' : 'var(--danger)',
              animation: isOnline ? 'pill-pulse 2.2s ease-in-out infinite' : 'none'
            }}
          />
          {isOnline ? 'Online' : 'Offline'}
          {isSimulated ? ' (sim)' : ''}
        </button>
        {displayName && <span style={styles.name}>{displayName}</span>}
      </div>
    </header>
  );
}

function NavButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...styles.navButton,
        color: active ? 'var(--accent)' : 'var(--text-muted)',
        borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent'
      }}
    >
      {label}
    </button>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 32px',
    background: 'linear-gradient(180deg, rgba(11,14,20,0.98), rgba(11,14,20,0.9))',
    position: 'sticky',
    top: 0,
    zIndex: 20,
    borderBottom: '1px solid var(--border)'
  },
  left: { display: 'flex', alignItems: 'center', gap: 36 },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: 26,
    letterSpacing: 2,
    color: 'var(--accent)'
  },
  nav: { display: 'flex', gap: 22 },
  navButton: {
    background: 'none',
    border: 'none',
    fontSize: 14,
    fontWeight: 600,
    padding: '6px 2px',
    letterSpacing: 0.4,
    transition: 'color 160ms ease, border-color 160ms ease'
  },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  statusPill: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--surface)',
    border: '1px solid',
    borderRadius: 999,
    padding: '6px 14px',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    transition: 'border-color 200ms ease, color 200ms ease'
  },
  dot: { width: 8, height: 8, borderRadius: '50%' },
  name: { fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }
};
