// Theme toggle helpers, shared so every PMG app uses the same localStorage
// key and the same data-theme attribute convention that tokens.css reacts
// to. Plain JS, no framework — works the same from a React onClick handler
// or anywhere else. subscribeTheme is meant for React's useSyncExternalStore,
// the correct way to read client-only state (localStorage/matchMedia) that
// can differ from the server-rendered snapshot without a setState-in-effect
// anti-pattern or a hydration-mismatch warning.
const STORAGE_KEY = 'pmg-theme'; // stored value: 'light' | 'dark'; absent = follow system
const CHANGE_EVENT = 'pmg-theme-change'; // dispatched on THIS tab's own change; 'storage' covers other tabs

export function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getEffectiveTheme() {
  const stored = getStoredTheme();
  if (stored === 'light' || stored === 'dark') return stored;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else root.removeAttribute('data-theme');
}

// Pins an explicit choice (what a toggle click should call).
export function setTheme(theme) {
  try {
    if (theme === 'light' || theme === 'dark') localStorage.setItem(STORAGE_KEY, theme);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore (private browsing, storage disabled, etc.)
  }
  applyTheme(theme);
  try {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // ignore (no window, e.g. SSR)
  }
}

export function toggleTheme() {
  setTheme(getEffectiveTheme() === 'dark' ? 'light' : 'dark');
}

// Call once on app start (e.g. in a top-level useEffect) to apply a stored
// preference. Doesn't prevent a flash of the wrong theme by itself — see
// the inline anti-flash snippet in the README for that.
export function initTheme() {
  const stored = getStoredTheme();
  if (stored === 'light' || stored === 'dark') applyTheme(stored);
}

// subscribe callback for useSyncExternalStore(subscribeTheme, getEffectiveTheme, () => 'light'):
//   const theme = useSyncExternalStore(subscribeTheme, getEffectiveTheme, () => 'light')
// Fires on this tab's own toggle (CHANGE_EVENT) and other tabs' changes (storage).
export function subscribeTheme(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
