import { templateContent } from '@/data/seed';
import { DEFAULT_PAGE_BG } from '@/theme/tokens';
import { ageAt, ageLabel, formatLong, MONTHS, parse } from './dates';
import type { Book, Page, PageElement, PageType, TemplateKey, TextElement } from './types';

export function newId(prefix = 'p'): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export const TYPE_LABELS: Record<PageType, string> = {
  note: 'Not',
  photo: 'Fotoğraf',
  illus: 'Çizim',
  collage: 'Aile hikâyesi',
  free: 'Serbest çizim',
  mixed: 'Fotoğraf ve rakam',
  blank: 'Serbest sayfa',
};

export const TEMPLATES: { key: TemplateKey; label: string; desc: string }[] = [
  { key: 'portre', label: 'Suluboya portre', desc: 'Ortada bir çizim, altında tarih ve el yazısı not' },
  { key: 'rakam', label: 'Rakam ve çizim', desc: 'Kuru boya ay rakamı, küçük bir taç ve yıldızlar' },
  { key: 'not', label: 'Sadece not', desc: 'Kısa bir yazı ve köşede küçük bir çizim' },
  { key: 'hikaye', label: 'Aile hikâyesi', desc: 'Birkaç çizim, aralarında kısa notlar' },
  { key: 'kenarsiz', label: 'Kenarsız görsel', desc: 'Görsel sayfaya taşar, notlar çevresinde' },
  { key: 'serbest', label: 'Serbest çizim', desc: 'Kalemle doğrudan sayfaya çiz' },
];

/** bind alanı olan metinleri sayfanın tarihine göre hesaplar. */
export function resolveText(el: TextElement, page: Pick<Page, 'date'>, birth: string): string {
  if (el.bind === 'date') return `${formatLong(page.date)} · ${ageLabel(ageAt(birth, page.date))}`;
  if (el.bind === 'day') return formatLong(page.date);
  if (el.bind === 'ageMonths') {
    const a = ageAt(birth, page.date);
    return a ? String(a.months) : '0';
  }
  return el.text;
}

function cloneEls(els: PageElement[]): PageElement[] {
  return els.map((e) => ({ ...e, id: newId('e') }));
}

export function createPage(template: TemplateKey, date: string): Page {
  const t = templateContent[template] ?? templateContent.blank;
  return {
    id: newId('p'),
    title: '',
    date,
    type: t.type,
    bg: t.bg || DEFAULT_PAGE_BG,
    els: cloneEls(t.els),
    status: 'draft',
    updatedAt: new Date().toISOString(),
  };
}

export function duplicatePage(p: Page): Page {
  return { ...p, id: newId('p'), title: p.title ? `${p.title} (kopya)` : '', els: cloneEls(p.els), sample: false, status: 'saved', updatedAt: new Date().toISOString() };
}

/** Yeni öğenin dikeyde yerleşeceği yer: en alttaki öğenin altı. */
export function nextY(page: Page): number {
  let y = 24;
  for (const e of page.els) {
    if (e.t === 'draw') continue;
    const h = 'h' in e ? e.h : e.t === 'hand' || e.t === 'body' || e.t === 'num' ? e.size * 1.4 : 40;
    y = Math.max(y, e.y + h + 12);
  }
  return Math.min(y, 470);
}

export type Grouping = 'day' | 'month' | 'year';
export type PageGroup = { key: string; label: string; sub: string; num?: string; pages: Page[] };

export function sortByDate(pages: Page[], dir: 'asc' | 'desc' = 'desc'): Page[] {
  return [...pages].sort((a, b) => (dir === 'asc' ? 1 : -1) * (a.date.localeCompare(b.date) || a.updatedAt.localeCompare(b.updatedAt)));
}

export function groupPages(pages: Page[], by: Grouping, birth: string): PageGroup[] {
  const groups = new Map<string, PageGroup>();
  for (const p of sortByDate(pages)) {
    const x = parse(p.date);
    const key = by === 'day' ? p.date : by === 'month' ? p.date.slice(0, 7) : String(x.y);
    let g = groups.get(key);
    if (!g) {
      const a = ageAt(birth, p.date);
      const label = by === 'day' ? formatLong(p.date) : by === 'month' ? `${MONTHS[x.m - 1]} ${x.y}` : String(x.y);
      const sub = by === 'year' ? '' : ageLabel(a);
      g = { key, label, sub, num: by === 'month' && a ? String(a.months) : undefined, pages: [] };
      groups.set(key, g);
    }
    g.pages.push(p);
  }
  for (const g of groups.values()) {
    const n = g.pages.length;
    g.sub = [g.sub, `${n} sayfa`].filter(Boolean).join(' · ');
  }
  return [...groups.values()];
}

export function pagesOfBook(book: Book, pages: Page[]): Page[] {
  const byId = new Map(pages.map((p) => [p.id, p]));
  return book.pageIds.map((id) => byId.get(id)).filter((p): p is Page => !!p);
}

export type Spread = { left: Slot | null; right: Slot | null };
export type Slot = { kind: 'cover' } | { kind: 'back' } | { kind: 'end' } | { kind: 'page'; page: Page; no: number };

/** Kitabın sırası: ön kapak, sayfalar, arka kapak. */
export function bookSequence(book: Book, pages: Page[]): Slot[] {
  const seq: Slot[] = [{ kind: 'cover' }];
  pagesOfBook(book, pages).forEach((page, i) => seq.push({ kind: 'page', page, no: i + 1 }));
  seq.push({ kind: 'back' });
  return seq;
}

/** Açık kitap görünümü: kapak sağda tek başına, sonra çiftler, arka kapak solda. */
export function bookSpreads(seq: Slot[]): Spread[] {
  const spreads: Spread[] = [{ left: null, right: seq[0] }];
  const mid = seq.slice(1, -1);
  for (let i = 0; i < mid.length; i += 2) spreads.push({ left: mid[i], right: mid[i + 1] ?? { kind: 'end' } });
  spreads.push({ left: seq[seq.length - 1], right: null });
  return spreads;
}

export const FORMAT_LABELS: Record<Book['format'], { label: string; dims: string; ratio: number }> = {
  a5: { label: 'A5', dims: '14,8 × 21 cm', ratio: 424 / 300 },
  a4: { label: 'A4', dims: '21 × 29,7 cm', ratio: 424 / 300 },
  kare: { label: 'Kare', dims: '21 × 21 cm', ratio: 1 },
};
