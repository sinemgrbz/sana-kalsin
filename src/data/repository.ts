import type { AppData } from '@/domain/types';
import { kv } from './kv';
import { initialData, isAppData, withoutSamples } from './initial';

/**
 * Verinin nerede durduğunu soyutlayan arayüz.
 * Bugün: LocalRepository (cihaz içi). Sonra: SupabaseRepository aynı arayüzle eklenir,
 * ekranlar hiç değişmez.
 */
export interface Repository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
  reset(): Promise<AppData>;
}

const KEY = 'sana-kalsin/data/v1';

export class LocalRepository implements Repository {
  async load(): Promise<AppData> {
    try {
      const raw = await kv.get(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isAppData(parsed)) return withoutSamples(parsed);
      }
    } catch {
      // Bozuk ya da okunamayan veri: örnek veriyle başla, eskisini ezme.
      return initialData();
    }
    const fresh = initialData();
    await this.save(fresh);
    return fresh;
  }

  async save(data: AppData): Promise<void> {
    await kv.set(KEY, JSON.stringify(data));
  }

  async reset(): Promise<AppData> {
    const fresh = initialData();
    await this.save(fresh);
    return fresh;
  }
}

export { exportJson, importJson, initialData } from './initial';

export const repository: Repository = new LocalRepository();
