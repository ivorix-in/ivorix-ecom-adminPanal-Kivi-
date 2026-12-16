import { useState } from 'react';

const STORAGE_KEY = 'ivorix.sidebar';

/** Wide or narrow sidebar, remembered on this device. */
export function useSidebar() {
  const [wide, setWide] = useState(() => localStorage.getItem(STORAGE_KEY) === 'wide');

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, wide ? 'narrow' : 'wide');
    setWide(!wide);
  };

  return { wide, toggle };
}
