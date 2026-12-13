import { newId } from './pages';
import type { FamilyKind, PageElement, StickerKind, TextElement } from './types';

const INK = '#2B2724';
const RED = '#D91D3D';
const SOFT = '#6B655E';

/** Düzenleyicinin "Ekle" menüsündeki öğeler için başlangıç değerleri. */
export const make = {
  body: (y: number): TextElement => ({ id: newId('e'), t: 'body', x: 24, y, w: 294, text: 'Bugün…', font: 'kalam', weight: 300, size: 17, color: INK, lh: 1.5 }),
  hand: (y: number): TextElement => ({ id: newId('e'), t: 'hand', x: 24, y, w: 260, text: 'bunu hiç unutma', font: 'caveat', weight: 700, size: 28, color: RED, lh: 1.1 }),
  title: (y: number): TextElement => ({ id: newId('e'), t: 'hand', x: 24, y, w: 294, text: 'Başlık', font: 'caveat', weight: 700, size: 40, color: INK, lh: 1.05 }),
  date: (y: number): TextElement => ({ id: newId('e'), t: 'body', x: 24, y, w: 294, text: '', font: 'kalam', weight: 400, size: 14, color: SOFT, bind: 'date' }),
  num: (y: number): TextElement => ({ id: newId('e'), t: 'num', x: 18, y, w: 170, text: '', font: 'fredoka', weight: 600, size: 160, color: RED, bind: 'ageMonths' }),
  sticker: (kind: StickerKind, y: number): PageElement => {
    const big = kind === 'cup' || kind === 'socks' || kind === 'bowl' || kind === 'window';
    return { id: newId('e'), t: 'sticker', kind, x: 200, y, w: big ? 110 : 74, h: big ? 88 : 60, r: -6 };
  },
  art: (kind: FamilyKind, y: number): PageElement => ({ id: newId('e'), t: 'scene', kind, bare: true, x: 21, y, w: 300, h: 240 }),
  photo: (src: string, aspect: number, y: number): PageElement => {
    const w = 300;
    const h = Math.round(Math.min(360, Math.max(160, w / (aspect || 1.3))));
    return { id: newId('e'), t: 'scene', src, x: 21, y, w, h };
  },
};

/** Seçili öğeyi büyüt/küçült. Metinde yazı boyu, görselde kutu ölçeklenir. */
export function scaleElement(el: PageElement, f: number): PageElement {
  if (el.t === 'draw') return el;
  if (el.t === 'scene' || el.t === 'sticker') {
    const w = Math.round(Math.max(24, Math.min(520, el.w * f)));
    return { ...el, w, h: Math.round((el.h * w) / el.w) };
  }
  const size = Math.round(Math.max(9, Math.min(260, el.size * f)) * 10) / 10;
  return { ...el, size, w: Math.round(Math.max(40, Math.min(342, el.w * (el.t === 'num' ? f : 1)))) };
}

export function isText(el: PageElement | undefined): el is TextElement {
  return !!el && (el.t === 'hand' || el.t === 'body' || el.t === 'num');
}
