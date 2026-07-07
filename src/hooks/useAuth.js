import { useEffect, useState } from 'react';
import { subscribeToAuthChanges } from '../firebase.js';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    // Cleanup avoids leaking the listener when the component tree unmounts.
    return unsubscribe;
  }, []);

  return { user, authReady };
}
