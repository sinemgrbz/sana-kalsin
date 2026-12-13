import type { AppData } from '@/domain/types';
import { SAMPLE_BIRTH_DATE, sampleBooks, samplePages } from './seed';

/** Saf veri yardımcıları: depolamaya dokunmaz, testlerde ve her platformda çalışır. */

export function initialData(): AppData {
  return {
    version: 1,
    profile: { childName: 'Ömer Taha', birthDate: SAMPLE_BIRTH_DATE, showSamples: true },
    pages: samplePages.map((p) => ({ ...p })),
    books: sampleBooks.map((b) => ({ ...b })),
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

