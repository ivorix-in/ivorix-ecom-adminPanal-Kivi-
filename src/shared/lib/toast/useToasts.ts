import { useCallback, useEffect, useRef, useState } from 'react';
import { playNotificationSound } from './sound';

export interface Toast {
  id: number;
  text: string;
}

/** How long a message stays; the bar in the toast runs for the same time. */
export const TOAST_LIFETIME_MS = 4000;

/** Short pop-up messages that go away by themselves, with a soft chime. Pair with `ToastStack`. */
export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (text: string) => {
      const id = nextId.current++;
      playNotificationSound();
      setToasts((list) => [...list, { id, text }].slice(-3));
      timers.current.set(
        id,
        setTimeout(() => {
          dismiss(id);
        }, TOAST_LIFETIME_MS),
      );
    },
    [dismiss],
  );

  // Timers must not fire after the screen is gone.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  return { toasts, notify, dismiss };
}
