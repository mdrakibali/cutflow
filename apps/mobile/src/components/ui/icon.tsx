import Svg, { Path } from 'react-native-svg';

import { colors } from '@/config/design-tokens';

const paths = {
  back: 'M19 12H5m7 7-7-7 7-7',
  arrowRight: 'M5 12h14m-7-7 7 7-7 7',
  arrowUp: 'M12 19V5m-7 7 7-7 7 7',
  arrowDown: 'M12 5v14m-7-7 7 7 7-7',
  chevronRight: 'm9 18 6-6-6-6',
  chevronDown: 'm6 9 6 6 6-6',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  check: 'm4 12 5 5L20 6',
  more: 'M5 12h.01m6.99 0h.01m6.99 0H19',
  gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-1.5-6h3l.6 2.4 1.6.7 2.2-1.2 2.1 2.1-1.2 2.2.7 1.6 2.4.6v3l-2.4.6-.7 1.6 1.2 2.2-2.1 2.1-2.2-1.2-1.6.7-.6 2.4h-3l-.6-2.4-1.6-.7-2.2 1.2L4 18.9l1.2-2.2-.7-1.6-2.4-.6v-3l2.4-.6.7-1.6L4 7.1 6.1 5l2.2 1.2 1.6-.7.6-3Z',
  scissors:
    'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm2.2-4.8L21 3M8.2 7.8l3.7 3.9m2.8 2.8L21 21',
  film: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v18M17 3v18M3 9h4m-4 6h4m10-6h4m-4 6h4',
  gallery:
    'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm-6 7 5-4 4 4 4-6 5 6',
  camera: 'M4 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm13 4 5-3v10l-5-3',
  sparkles: 'm12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Zm6 0v5m-2.5-2.5h5',
  play: 'm8 5 11 7-11 7V5Z',
  pause: 'M9 5v14m6-14v14',
  captions:
    'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm6 4H7a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3m8-6h-3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3m-12 0h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm7 5v2',
  shield: 'M12 22s8-3 8-10V6l-8-4-8 4v6c0 7 8 10 8 10Zm-3-10 2 2 4-4',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2',
  edit: 'm13 6 5 5M4 20l4-.8L21 6l-4-4L4 15l-.8 5Z',
  refresh: 'M20 7v5h-5M4 17v-5h5m-5 0a8 8 0 0 1 14-5l2 5m-16 0 2 5a8 8 0 0 0 14-5',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-10h.01',
  warning: 'M12 3 2 21h20L12 3Zm0 7v4m0 3h.01',
  share: 'M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
  download: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  volume: 'M3 9v6h4l5 4V5L7 9H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9H3Zm13 0 5 6m0-6-5 6',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zm0 11h7v7h-7zM3 14h7v7H3z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
  drag: 'M5 7h14M5 12h14M5 17h14',
  layers: 'm12 2 10 6-10 6L2 8l10-6ZM2 12l10 6 10-6M2 16l10 6 10-6',
  contrast: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-20v20',
  link: 'm10 13 4-4m-5 7-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2-1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0',
  mail: 'M3 5h18v14H3V5Zm0 1 9 7 9-7',
  folder: 'M3 6h7l2 2h9v11H3V6Z',
  message: 'M4 4h16v12H9l-5 4V4Z',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 6 6',
  trash: 'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',
  undo: 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10',
  redo: 'm15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10',
  home: 'm3 10 9-7 9 7v10h-6v-6H9v6H3V10Z',
  globe:
    'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-20c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10ZM2 12h20',
  mic: 'M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3Zm6-3a6 6 0 0 1-12 0m6 6v4m-3 0h6',
  cloud: 'M7 18h11a4 4 0 0 0 0-8h-1A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9Z',
  device: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 16h2',
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 20,
  color = colors.primary,
  solid = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  solid?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path
        d={paths[name]}
        fill={solid ? color : 'none'}
        stroke={color}
        strokeWidth={name === 'more' ? 3 : 1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
