import type { SVGProps } from 'react';

/** Filled icon paths from the design; `stroke` icons are drawn as outlines. */
const icons = {
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M19.100 4.900 17 7M7 17l-2.100 2.100',
  home: 'M12 3 3.5 10v9.5A1.5 1.5 0 0 0 5 21h4.5v-5.5a2.5 2.5 0 0 1 5 0V21H19a1.5 1.5 0 0 0 1.5-1.5V10z',
  bag: 'M8 8V7a4 4 0 0 1 8 0v1h2.2l1.4 11a2 2 0 0 1-2 2H6.4a2 2 0 0 1-2-2L5.8 8zM10 8h4V7a2 2 0 0 0-4 0z',
  box: 'M12 2.5 4 6.8l8 4.3 8-4.3zM3.3 8.3v8.2l7.7 4.4v-8.4zM20.7 8.3v8.2L13 20.9v-8.4z',
  grid: 'M5 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM15 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM17 13a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4z',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 20c0-3.8 3.8-6 8.5-6s8.5 2.2 8.5 6a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
  tag: 'M3 4.5A1.5 1.5 0 0 1 4.5 3h7l9 9a1.7 1.7 0 0 1 0 2.4l-6.1 6.1a1.7 1.7 0 0 1-2.4 0l-9-9zM7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  report:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM7 12h2v5H7zM11 7h2v10h-2zM15 10h2v7h-2z',
  settings:
    'M19 10.4l2.7.2v2.8l-2.7.2-.9 2.2 1.7 2.1-1.9 1.9-2.1-1.7-2.2.9-.2 2.7h-2.8l-.2-2.7-2.2-.9-2.1 1.7-1.9-1.9 1.7-2.1-.9-2.2-2.7-.2v-2.8l2.7-.2.9-2.2-1.7-2.1 1.9-1.9 2.1 1.7 2.2-.9.2-2.7h2.8l.2 2.7 2.2.9 2.1-1.7 1.9 1.9-1.7 2.1zM12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
  store:
    'M5 3h14l2 5.5a3 3 0 0 1-1.5 2.5V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-8A3 3 0 0 1 3 8.5zM9 14h6v2.2H9z',
  bell: 'M12 2.5a1.5 1.5 0 0 0-1.5 1.6 6.5 6.5 0 0 0-5 6.4V15L4 17.5h16L18.5 15v-4.5a6.5 6.5 0 0 0-5-6.4A1.5 1.5 0 0 0 12 2.5zM9.5 19h5a2.5 2.5 0 0 1-5 0z',
  warning:
    'M10.6 4.3a1.6 1.6 0 0 1 2.8 0l7.8 13.8a1.6 1.6 0 0 1-1.4 2.4H4.2a1.6 1.6 0 0 1-1.4-2.4zM11 9.5h2v5h-2zM11 16h2v2h-2z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM11 7h2v4.5l3 1.8-1 1.7-4-2.4z',
  layers:
    'M12 3 2.5 8 12 13l9.5-5zM2.5 12 12 17l9.5-5-2.3-1.2L12 14.7l-7.2-3.9zM2.5 16 12 21l9.5-5-2.3-1.2L12 18.7l-7.2-3.9z',
  percent:
    'M6 18L18 6M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  warehouse: 'M12 3 3 8v13h3v-9h12v9h3V8zM8 14h8v2H8zM8 18h8v3H8z',
  star: 'M12 3l2.7 5.7 6.3.9-4.6 4.4 1.1 6.2-5.5-3-5.5 3 1.1-6.2L3 9.6l6.3-.9z',
  eye: 'M12 5C6.500 5 3 9.500 2 12c1 2.500 4.500 7 10 7s9-4.500 10-7c-1-2.500-4.500-7-10-7zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4',
  calendar: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4',
  plus: 'M12 5v14M5 12h14',
  download: 'M12 4v11M8 11l4 4 4-4M5 20h14',
  rupee: 'M7 5h10M7 9h10M7 5h3a4 4 0 0 1 0 8H7l7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevronRight: 'M9 6l6 6-6 6',
  panel: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16',
  chevronDown: 'M6 9l6 6 6-6',
  pencil: 'M5 19l1-4L16 5l3 3L9 18z',
  chevronLeft: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  minus: 'M5 12h14',
  more: 'M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  moreVertical:
    'M12 2.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2zM12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2zM12 16.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  upload: 'M12 16V5M8 9l4-4 4 4M5 20h14',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  logout: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  award: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13 7 21l5-3 5 3-1.5-8',
  eyeOff:
    'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.3 4 9 6a12.6 12.6 0 0 1-2.5 3.5M6.4 6.5C4.3 7.9 2.9 10 2.5 12c.7 2 4 6 9.5 6 1.4 0 2.6-.3 3.7-.7M9.9 9.9a3 3 0 0 0 4.2 4.2',
  ban: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8',
  users:
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM1.5 19c0-3.4 3.4-5.5 7.5-5.5s7.5 2.1 7.5 5.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1zM16 3.6a4 4 0 0 1 0 6.8 6 6 0 0 0 0-6.8zM17 13.8c3.2.5 5.5 2.4 5.5 5.2a1 1 0 0 1-1 1H18v-1c0-2.1-.4-3.9-1-5.2z',
  shield:
    'M12 2.5 4 5.5V11c0 5 3.4 8.9 8 10.5 4.600-1.6 8-5.500 8-10.500V5.500zM10.800 15.400l-3.100-3.100 1.400-1.400 1.700 1.700 4.100-4.100 1.400 1.400z',
  key: 'M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 12l9-9M16 7l3 3M14 9l2 2',
} as const;

export type IconName = keyof typeof icons;

const outlined = new Set<IconName>([
  'percent',
  'search',
  'calendar',
  'plus',
  'download',
  'rupee',
  'check',
  'chevronRight',
  'panel',
  'moon',
  'sun',
  'chevronDown',
  'pencil',
  'chevronLeft',
  'close',
  'menu',
  'minus',
  'trash',
  'copy',
  'upload',
  'info',
  'logout',
  'award',
  'eyeOff',
  'ban',
  'key',
]);

type IconProps = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export function Icon({ name, size = 20, ...props }: IconProps) {
  const paint = outlined.has(name)
    ? {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
      }
    : { fill: 'currentColor', fillRule: 'evenodd' as const };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="flex-none"
      {...paint}
      {...props}
    >
      <path d={icons[name]} />
    </svg>
  );
}
