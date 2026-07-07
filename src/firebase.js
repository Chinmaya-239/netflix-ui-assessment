// Firebase is the ONLY auth mechanism for this app, per the assessment brief.
// Fill in your own project credentials in a `.env` file (see .env.example) —
// no keys are hard-coded here.
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let app;
let auth;

// Guard against re-initialising during hot-reload and against a missing
// config (so the rest of the UI can still be reviewed before Firebase keys
// are added).
export function getFirebaseAuth() {
  if (!auth) {
    if (!firebaseConfig.apiKey) {
      console.warn(
        '[firebase] No VITE_FIREBASE_* env vars found. Add a .env file (see .env.example) before testing sign-up/sign-in.'
      );
    }
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  }
  return auth;
}

export async function signUp(email, password, displayName) {
  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  return cred.user;
}

export async function signIn(email, password) {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signOutUser() {
  const auth = getFirebaseAuth();
  await firebaseSignOut(auth);
}

export function subscribeToAuthChanges(callback) {
  const auth = getFirebaseAuth();
  // Returns the unsubscribe function so callers can clean up in useEffect.
  return onAuthStateChanged(auth, callback);
}
