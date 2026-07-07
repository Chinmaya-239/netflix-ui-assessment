import React, { useState } from 'react';
import { signIn, signUp } from '../firebase.js';

export default function AuthScreen() {
  const [mode, setMode] = useState('signup'); // 'signup' | 'signin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUp(email, password, name);
      } else {
        await signIn(email, password);
      }
      // On success, the onAuthStateChanged listener in useAuth flips the
      // app straight to the Home screen — no manual redirect needed here.
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.wrap}>
      <div className="film-strip" style={{ position: 'absolute', top: 0, left: 0 }} />
      <div style={styles.card}>
        <span style={styles.logo}>REEL•FEED</span>
        <h1 style={styles.heading}>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p style={styles.subheading}>
          {mode === 'signup'
            ? 'Set up an account to build a watchlist and track what you\u2019ve watched.'
            : 'Sign in to pick up where you left off.'}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'signup' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              style={styles.input}
              required
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            style={styles.input}
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 6 characters)"
            minLength={6}
            style={styles.input}
            required
          />
          {error && <p style={styles.error}>{error}</p>}
          <button className="icon-btn primary" type="submit" disabled={submitting} style={{ marginTop: 6 }}>
            {submitting ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Sign in'}
          </button>
        </form>

        <button
          style={styles.switchMode}
          onClick={() => {
            setMode(mode === 'signup' ? 'signin' : 'signup');
            setError(null);
          }}
        >
          {mode === 'signup' ? 'Already have an account? Sign in' : "New here? Create an account"}
        </button>
      </div>
      <div className="film-strip" style={{ position: 'absolute', bottom: 0, left: 0 }} />
    </div>
  );
}

function friendlyError(err) {
  const code = err?.code || '';
  if (code.includes('email-already-in-use')) return 'That email is already registered — try signing in instead.';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Incorrect email or password.';
  }
  if (code.includes('weak-password')) return 'Password should be at least 6 characters.';
  if (code.includes('invalid-api-key') || code.includes('api-key-not-valid')) {
    return 'Firebase is not configured yet — add your project keys to a .env file (see .env.example).';
  }
  return err?.message || 'Something went wrong. Please try again.';
}

const styles = {
  wrap: {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at 50% 0%, #171b28 0%, var(--bg) 60%)'
  },
  card: {
    width: 400,
    padding: '40px 36px',
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    boxShadow: 'var(--shadow)',
    animation: 'scale-in 260ms cubic-bezier(0.2,0.8,0.2,1) both'
  },
  logo: { fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--accent)', letterSpacing: 2 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 30, margin: '18px 0 6px', letterSpacing: 0.5 },
  subheading: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.5 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: {
    padding: '12px 14px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    color: 'var(--text)',
    fontSize: 14,
    fontFamily: 'var(--font-body)'
  },
  error: { color: 'var(--danger)', fontSize: 12, margin: 0 },
  switchMode: {
    marginTop: 18,
    background: 'none',
    border: 'none',
    color: 'var(--teal)',
    fontSize: 13,
    width: '100%',
    textAlign: 'center'
  }
};
