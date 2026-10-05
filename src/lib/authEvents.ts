type Listener = () => void;

const listeners = new Set<Listener>();

/** Call from the API client when a request returns 401 (token expired/invalid). */
export function emitUnauthorized() {
  listeners.forEach((listener) => listener());
}

/**
 * Call once from AuthProvider to react to session expiry.
 * Returns an unsubscribe function for cleanup.
 */
export function onUnauthorized(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
