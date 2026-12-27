// Lightweight publish/subscribe Event Bus for Mini-Astro Studio modules.
const listeners = new Map();

export function on(eventName, handler) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }
  listeners.get(eventName).add(handler);
  return () => off(eventName, handler);
}

export function off(eventName, handler) {
  const bucket = listeners.get(eventName);
  if (!bucket) return;
  bucket.delete(handler);
  if (bucket.size === 0) {
    listeners.delete(eventName);
  }
}

export function emit(eventName, payload) {
  const bucket = listeners.get(eventName);
  if (!bucket) return;
  for (const handler of bucket) {
    try {
      handler(payload);
    } catch (error) {
      console.error(`[Studio Bus] Error in handler for "${eventName}":`, error);
    }
  }
}

export function clearAll() {
  listeners.clear();
}
