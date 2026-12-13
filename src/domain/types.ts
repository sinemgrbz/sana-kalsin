import type { FontKey } from '@/theme/fonts';

/** Sayfadaki her şey 342 × 540 mantıksal koordinatlarda saklanır. */
type Base = { id: string; x: number; y: number; w: number; r?: number };

/** date: "14 Kasım 2026 · 6 aylık", day: "14 Kasım 2026", ageMonths: "6" */
export type TextBind = 'date' | 'day' | 'ageMonths';

/** El yazısı (hand), düz yazı (body) ya da büyük rakam (num). */
export type TextElement = Base & {
  t: 'hand' | 'body' | 'num';
  text: string;
  font: FontKey;
  weight: number;
  size: number;
  color: string;
  lh?: number;
  align?: 'left' | 'center' | 'right';
  /** Metin sayfanın tarihinden hesaplanır (tarih satırı ya da yaş rakamı). */
  bind?: TextBind;
};

/** Hazır aile çizimi ya da kullanıcının fotoğrafı (src). Çerçevesiz, sayfaya işlenmiş gibi. */
export type SceneElement = Base & {
  t: 'scene';
  h: number;
  kind?: FamilyKind;
  src?: string;
  bare?: boolean;
};

export type StickerElement = Base & { t: 'sticker'; h: number; kind: StickerKind };

/** Serbest çizim. d, sayfa koordinatlarında bir SVG yoludur. */
export type DrawElement = Base & { t: 'draw'; d: string; color: string; sw: number };

export type PageElement = TextElement | SceneElement | StickerElement | DrawElement;

export type PageType = 'illus' | 'collage' | 'note' | 'photo' | 'free' | 'mixed' | 'blank';

export type PageContent = {
  type: PageType;
  bg: string;
  texture?: 'dots';
  els: PageElement[];
};

export type Page = PageContent & {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  status: 'saved' | 'draft';
  /** Örnek içerik. Ayarlar'dan gizlenebilir / silinebilir. */
  sample?: boolean;
  updatedAt: string;
};

export type BookFormat = 'a5' | 'a4' | 'kare';
export type CoverStyle = 'renk' | 'rakam' | 'foto';
export type CoverColor = 'cherry' | 'butter' | 'cream' | 'paper' | 'ink';

export type Book = {
  id: string;
  title: string;
  sub: string;
  format: BookFormat;
  numbers: boolean;
  bleed: boolean;
  cover: { style: CoverStyle; color: CoverColor; num?: string; scene?: FamilyKind; hand?: string };
  pageIds: string[];
  sample?: boolean;
  updatedAt: string;
};

export type Profile = {
  childName: string;
  /** YYYY-MM-DD */
  birthDate: string;
  showSamples: boolean;
};

export type AppData = {
  version: 1;
  profile: Profile;
  pages: Page[];
  books: Book[];
};

export type FamilyKind = 'kucak' | 'eller' | 'park' | 'mama' | 'uyku' | 'bebek';
export type StickerKind =
  | 'bowl' | 'window' | 'socks' | 'cup' | 'sun' | 'heart'
  | 'arrow' | 'leaf' | 'cloud' | 'flower' | 'crown' | 'star';

export type TemplateKey = 'portre' | 'rakam' | 'not' | 'hikaye' | 'kenarsiz' | 'serbest' | 'blank';
