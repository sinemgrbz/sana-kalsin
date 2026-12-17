import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme/tokens';

/** Uygulamanın kendi ikon seti (yazı tipi ikonu yüklemez, her platformda aynı görünür). */
const ICONS = {
  home: (c: string) => <Path d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 01-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 014 19z" stroke={c} strokeWidth={1.9} strokeLinejoin="round" fill="none" />,
  today: (c: string) => (
    <>
      <Circle cx={12} cy={12} r={4} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
    </>
  ),
  notebook: (c: string) => (
    <>
      <Rect x={5} y={3.5} width={14} height={17} rx={2.5} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M9 3.5v17M12 8h4M12 11.5h4" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
    </>
  ),
  books: (c: string) => (
    <Path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z M12 6v13.5" stroke={c} strokeWidth={1.9} strokeLinejoin="round" fill="none" />
  ),
  plus: (c: string) => <Path d="M12 5v14M5 12h14" stroke={c} strokeWidth={2.2} strokeLinecap="round" />,
  close: (c: string) => <Path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth={2} strokeLinecap="round" />,
  back: (c: string) => <Path d="M15 5l-7 7 7 7" stroke={c} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  next: (c: string) => <Path d="M9 5l7 7-7 7" stroke={c} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  more: (c: string) => (
    <>
      <Circle cx={6} cy={12} r={1.7} fill={c} />
      <Circle cx={12} cy={12} r={1.7} fill={c} />
      <Circle cx={18} cy={12} r={1.7} fill={c} />
    </>
  ),
  settings: (c: string) => (
    <>
      <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
      <Circle cx={15} cy={7} r={2.2} stroke={c} strokeWidth={1.9} fill="none" />
      <Circle cx={9} cy={17} r={2.2} stroke={c} strokeWidth={1.9} fill="none" />
    </>
  ),
  undo: (c: string) => <Path d="M9 4L4 9l5 5M4 9h10a5.5 5.5 0 010 11h-3" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  redo: (c: string) => <Path d="M15 4l5 5-5 5M20 9H10a5.5 5.5 0 000 11h3" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  photo: (c: string) => (
    <>
      <Rect x={3} y={5} width={18} height={14} rx={3} stroke={c} strokeWidth={1.9} fill="none" />
      <Circle cx={9} cy={10} r={1.6} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M4 17l5-5 4 4 3-3 4 4" stroke={c} strokeWidth={1.9} strokeLinejoin="round" fill="none" />
    </>
  ),
  sparkle: (c: string) => (
    <Path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" fill="none" />
  ),
  text: (c: string) => <Path d="M5 6h14M12 6v13M9 19h6" stroke={c} strokeWidth={2} strokeLinecap="round" />,
  hand: (c: string) => <Path d="M4 17c3-6 5-9 7-9 1.5 0 1 3-.5 5.5S9 18 11 18c2.5 0 3.5-4 5-4 1 0 1 2 .5 3.5M18 18c.8 0 2-.5 2-1.5" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  number: (c: string) => <Path d="M8 4l-2 16M16 4l-2 16M4 9h16M3 15h16" stroke={c} strokeWidth={1.9} strokeLinecap="round" />,
  calendar: (c: string) => (
    <>
      <Rect x={3.5} y={5} width={17} height={15} rx={3} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M3.5 10h17M8 3v4M16 3v4" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
    </>
  ),
  heart: (c: string) => <Path d="M12 20.5C6 17 3 13.5 3 9.8 3 7 5.2 5 7.8 5c1.7 0 3.2.9 4.2 2.3C13 5.9 14.5 5 16.2 5 18.8 5 21 7 21 9.8c0 3.7-3 7.2-9 10.7z" stroke={c} strokeWidth={1.9} strokeLinejoin="round" fill="none" />,
  pen: (c: string) => <Path d="M4 20c1-4 3-6 6-6 2 0 3 1 3 3 0 2-2 3-4 3M13 13l7-7-2-2-7 7" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  paper: (c: string) => (
    <>
      <Rect x={4} y={4} width={16} height={16} rx={3} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M4 14l16-6" stroke={c} strokeWidth={1.9} />
    </>
  ),
  trash: (c: string) => <Path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  copy: (c: string) => (
    <>
      <Rect x={8} y={8} width={12} height={12} rx={2.5} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" stroke={c} strokeWidth={1.9} fill="none" />
    </>
  ),
  front: (c: string) => <Path d="M12 19V7M7 11l5-5 5 5M5 21h14" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  rotate: (c: string) => <Path d="M20 11a8 8 0 10-2.3 6.2M20 5v6h-6" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  minus: (c: string) => <Path d="M5 12h14" stroke={c} strokeWidth={2.2} strokeLinecap="round" />,
  check: (c: string) => <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  zoom: (c: string) => (
    <>
      <Circle cx={11} cy={11} r={6.5} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M16 16l4 4M8 11h6M11 8v6" stroke={c} strokeWidth={1.9} strokeLinecap="round" />
    </>
  ),
  lock: (c: string) => (
    <>
      <Rect x={5} y={10.5} width={14} height={10} rx={2.5} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M8 10.5V8a4 4 0 018 0v2.5" stroke={c} strokeWidth={1.9} fill="none" />
    </>
  ),
  download: (c: string) => <Path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
  select: (c: string) => (
    <>
      <Circle cx={12} cy={12} r={8.5} stroke={c} strokeWidth={1.9} fill="none" />
      <Path d="M8 12.3l2.8 2.8L16.5 9.5" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      {ICONS[name](color)}
    </Svg>
  );
}
