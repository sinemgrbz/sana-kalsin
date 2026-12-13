import { useWindowDimensions } from 'react-native';

/**
 * Pencere boyut sınıfları. Aynı bileşenler üç düzende çalışır:
 *  - compact  (< 640):  telefon. Alt menü, tek sütun.
 *  - medium   (640–1023): tablet / dar pencere. Solda ikon rayı.
 *  - expanded (≥ 1024): masaüstü. Solda yan menü, çok sütunlu içerik.
 * Mobil uygulamaya geçişte de aynı sınıflar kullanılır (tablet = medium/expanded).
 */
export type SizeClass = 'compact' | 'medium' | 'expanded';

export const BREAKPOINTS = { medium: 640, expanded: 1024 } as const;

export function sizeClassFor(width: number): SizeClass {
  if (width >= BREAKPOINTS.expanded) return 'expanded';
  if (width >= BREAKPOINTS.medium) return 'medium';
  return 'compact';
}

export const NAV_WIDTH: Record<SizeClass, number> = { compact: 0, medium: 88, expanded: 248 };
export const BOTTOM_BAR_H = 64;
export const CONTENT_MAX = 1120;

export type Layout = {
  width: number;
  height: number;
  size: SizeClass;
  isCompact: boolean;
  isWide: boolean;
  /** Ana menü görünürken içerik alanının genişliği. */
  contentWidth: number;
  /** Sayfa kenar boşluğu. */
  gutter: number;
};

export function computeLayout(width: number, height: number, navVisible = true): Layout {
  const size = sizeClassFor(width);
  const gutter = size === 'compact' ? 20 : size === 'medium' ? 32 : 40;
  const nav = navVisible ? NAV_WIDTH[size] : 0;
  const contentWidth = Math.min(CONTENT_MAX, width - nav - gutter * 2);
  return { width, height, size, isCompact: size === 'compact', isWide: size !== 'compact', contentWidth, gutter };
}

export function useLayout(navVisible = true): Layout {
  const { width, height } = useWindowDimensions();
  return computeLayout(width, height, navVisible);
}

/** Bir ızgarada verilen en küçük öğe genişliğine göre sütun sayısı ve öğe genişliği. */
export function gridFor(available: number, minItem: number, gap: number, minCols = 2, maxCols = 8) {
  const cols = Math.max(minCols, Math.min(maxCols, Math.floor((available + gap) / (minItem + gap))));
  const item = Math.floor((available - gap * (cols - 1)) / cols);
  return { cols, item };
}
