// Theme toggle helpers, shared so every PMG app uses the same localStorage
// key and the same data-theme attribute convention that tokens.css reacts
// to. Plain JS, no framework — works the same from a React onClick handler
// or anywhere else.
const STORAGE_KEY = 'pmg-theme'; // stored value: 'light' | 'dark'; absent = follow system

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
