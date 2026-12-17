/**
 * Sana Kalsın tasarım tokenları (Tereyağı).
 *
 * Arayüz paleti yalnızca bu altı renkten oluşur. Mavi ve pembe arayüzde yok.
 * Defter ve kitap sayfaları bu paletten bağımsızdır (bkz. pageColors).
 */
export const palette = {
  cherry: '#D91D3D',
  butter: '#FFE08A',
  cream: '#FFF2CC',
  paper: '#EEEAE2',
  warmWhite: '#FCF9F2',
  ink: '#25221F',
} as const;

export const colors = {
  ...palette,
  // Arayüz zemini: daha ferah, nötre yakın sıcak beyaz; ikincil yüzeyler açık taş grisi.
  warmWhite: '#FAF9F7',
  paper: '#F1EFEB',
  bg: '#FAF9F7',
  surface: '#FFFFFF',
  ink2: '#57514A',
  ink3: '#3A3631',
  muted: '#7A746D',
  line: 'rgba(37,34,31,0.08)',
  lineStrong: 'rgba(37,34,31,0.22)',
  scrim: 'rgba(37,34,31,0.36)',
  onCherry: '#FFFFFF',
  desk: '#F1EFEB',
} as const;

/** Sayfa (kâğıt) renkleri: arayüzden bağımsız, varsayılan düz beyaz / kırık beyaz. */
export const pageColors = ['#FFFFFF', '#FFFDF9', '#FBF7EF', '#FFF8E6', '#F7F4EE'] as const;
export const DEFAULT_PAGE_BG = '#FFFDF9';

/** Sayfa üzerindeki yazı ve kalem renkleri (sanat paleti). */
export const inkColors = ['#25221F', '#D91D3D', '#6B655E', '#E9A400', '#5E7A52'] as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

/** Sayfanın mantıksal boyutu. Her sayfa bu koordinatlarda saklanır, ekrana ölçeklenir. */
export const PAGE_W = 342;
export const PAGE_H = 540;
export const PAGE_RATIO = PAGE_H / PAGE_W;
