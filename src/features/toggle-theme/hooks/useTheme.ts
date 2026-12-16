import { useSyncExternalStore } from 'react';
import { getTheme, setTheme, subscribeTheme } from '@/shared/lib';

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  return {
    theme,
    toggle: () => {
      setTheme(theme === 'dark' ? 'light' : 'dark');
    },
  };
}
