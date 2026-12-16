import { useEffect, useRef } from 'react';

/** Closes a popup on an outside click or Escape. Put the returned ref around trigger and popup. */
export function useDismiss<Target extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<Target>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  return ref;
}
