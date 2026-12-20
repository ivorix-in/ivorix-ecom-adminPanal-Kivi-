import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * Shows a message handed over by the screen that navigated here
 * (`navigate(to, { state: { notice } })`), once.
 */
export function useNavigationNotice(notify: (text: string) => void): void {
  const location = useLocation();
  const navigate = useNavigate();
  const shown = useRef(false);

  useEffect(() => {
    const state: unknown = location.state;
    if (shown.current || typeof state !== 'object' || state === null) return;
    if (!('notice' in state) || typeof state.notice !== 'string') return;
    shown.current = true;
    notify(state.notice);
    // Forget it, so a reload or the back button does not say it again.
    void navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location, navigate, notify]);
}
