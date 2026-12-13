/**
 * Fotoğrafı çizime dönüştüren servis.
 *
 * Güvenlik kuralları:
 *  - Görsel üretim anahtarı ASLA uygulama kodunda durmaz. Uygulama yalnızca kendi
 *    sunucu fonksiyonumuzu çağırır (ör. Supabase Edge Function), anahtar orada saklanır.
 *  - Fotoğraf gönderilmeden önce kullanıcı bilgilendirilir ve onay verir (ConsentSheet).
 *  - Servis bağlı değilse sahte sonuç gösterilmez; durum açıkça söylenir.
 */
export type IllustrationStyle = 'suluboya' | 'kurukalem' | 'pastel' | 'kursun' | 'aile' | 'minimal';

export const STYLES: { key: IllustrationStyle; label: string }[] = [
  { key: 'suluboya', label: 'Suluboya' },
  { key: 'kurukalem', label: 'Kuru boya' },
  { key: 'pastel', label: 'Pastel' },
  { key: 'kursun', label: 'Kurşun kalem' },
  { key: 'aile', label: 'Aile çizimi' },
  { key: 'minimal', label: 'Sade çizgi' },
];

export interface IllustrationService {
  readonly configured: boolean;
  transform(photoUri: string, style: IllustrationStyle): Promise<{ uri: string }>;
}

class NotConfigured implements IllustrationService {
  readonly configured = false;
  async transform(): Promise<{ uri: string }> {
    throw new Error('Çizim servisi bu sürümde bağlı değil.');
  }
}

export const illustrationService: IllustrationService = new NotConfigured();
