/**
 * Web için cihaz içi depo: IndexedDB.
 * localStorage'ın ~5 MB sınırı fotoğraflar için yetmez; IndexedDB çok daha geniştir.
 * Veriler yalnızca bu tarayıcıda kalır, hiçbir sunucuya gönderilmez.
 */
const DB = 'sana-kalsin';
const STORE = 'kv';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

const memory = new Map<string, string>();
const hasIdb = typeof indexedDB !== 'undefined';

export const kv = {
  async get(key: string): Promise<string | null> {
    if (!hasIdb) return memory.get(key) ?? null;
    const v = await tx<unknown>('readonly', (s) => s.get(key));
    return typeof v === 'string' ? v : null;
  },
  async set(key: string, value: string): Promise<void> {
    if (!hasIdb) {
      memory.set(key, value);
      return;
    }
    await tx('readwrite', (s) => s.put(value, key));
  },
  async remove(key: string): Promise<void> {
    if (!hasIdb) {
      memory.delete(key);
      return;
    }
    await tx('readwrite', (s) => s.delete(key));
  },
};
