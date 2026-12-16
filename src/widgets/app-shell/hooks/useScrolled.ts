import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => {
    window.removeEventListener('scroll', onChange);
  };
};

/** True once the page has moved off the top. */
export function useScrolled(offset = 8) {
  return useSyncExternalStore(subscribe, () => window.scrollY > offset);
}
