import { useCallback, useEffect, useState } from 'react';

/** Where the side navigation stops being a slide-out menu and becomes a fixed column (Tailwind `md`). */
const DESKTOP_QUERY = '(min-width: 768px)';

/**
 * The slide-out navigation of narrow screens. It closes on Escape and when the window grows to
 * desktop width, so it can never stay open behind the fixed column.
 */
export function useMobileNav() {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => {
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    // jsdom has no matchMedia.
    const media = typeof window.matchMedia === 'function' ? window.matchMedia(DESKTOP_QUERY) : null;
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    media?.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      media?.removeEventListener('change', onChange);
    };
  }, [open]);

  return { open, show, hide };
}
