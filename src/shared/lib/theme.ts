export type Theme = 'light' | 'dark';

/** Also read by the inline script in index.html; change both together. */
const STORAGE_KEY = 'ivorix.theme';
const listeners = new Set<() => void>();

const systemDark = () =>
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : undefined;

/** The saved choice, otherwise the device setting. */
export function getTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return systemDark()?.matches ? 'dark' : 'light';
}

function apply() {
  document.documentElement.classList.toggle('dark', getTheme() === 'dark');
  listeners.forEach((listener) => {
    listener();
  });
}

export function setTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme);
  apply();
}

/** Call once at startup. Follows later device and other-tab changes. */
export function initTheme() {
  apply();
  systemDark()?.addEventListener('change', apply);
  window.addEventListener('storage', apply);
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
