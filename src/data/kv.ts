import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cihaz içi anahtar-değer deposu (iOS / Android).
 * Web sürümü kv.web.ts dosyasındadır (IndexedDB) ve Metro onu otomatik seçer.
 */
export const kv = {
  async get(key: string): Promise<string | null> {
    return AsyncStorage.getItem(key);
  },
  async set(key: string, value: string): Promise<void> {
    await AsyncStorage.setItem(key, value);
  },
  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};
