import type { AppData } from '@/domain/types';
import { SAMPLE_BIRTH_DATE } from './seed';

/** Saf veri yardımcıları: depolamaya dokunmaz, testlerde ve her platformda çalışır. */

export function initialData(): AppData {
  return {
    version: 1,
    profile: { childName: 'Ömer Taha', birthDate: SAMPLE_BIRTH_DATE, showSamples: false },
    pages: [],
    books: [],
  };
}

/**
 * Örnek sayfalar artık defterde durmaz; yalnızca "Yeni anı" ekranında
 * hazır tasarım olarak sunulur. Eski sürümden kalan örnekleri ayıklar.
 */
export function withoutSamples(d: AppData): AppData {
  if (!d.pages.some((p) => p.sample) && !d.books.some((b) => b.sample)) return d;
  const pages = d.pages.filter((p) => !p.sample);
  const ids = new Set(pages.map((p) => p.id));
  return {
    ...d,
    profile: { ...d.profile, showSamples: false },
    pages,
    books: d.books.filter((b) => !b.sample).map((b) => ({ ...b, pageIds: b.pageIds.filter((x) => ids.has(x)) })),
  };
}

export function isAppData(x: unknown): x is AppData {
  const d = x as AppData;
  return !!d && d.version === 1 && !!d.profile && Array.isArray(d.pages) && Array.isArray(d.books);
}

/** Yedek dosyası: kullanıcının kendi bilgisayarına indirdiği JSON. */
export function exportJson(data: AppData): string {
  return JSON.stringify({ app: 'sana-kalsin', exportedAt: new Date().toISOString(), data }, null, 1);
}

export function importJson(text: string): AppData | null {
  try {
    const parsed = JSON.parse(text) as { data?: unknown };
    return isAppData(parsed.data) ? parsed.data : null;
  } catch {
    return null;
  }
}

