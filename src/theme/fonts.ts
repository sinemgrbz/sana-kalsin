import { Caveat_500Medium, Caveat_600SemiBold, Caveat_700Bold } from '@expo-google-fonts/caveat';
import { Fredoka_500Medium, Fredoka_600SemiBold } from '@expo-google-fonts/fredoka';
import { Kalam_300Light, Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

/** useFonts'a verilecek dosyalar. */
export const fontFiles = {
  Caveat_500Medium,
  Caveat_600SemiBold,
  Caveat_700Bold,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Kalam_300Light,
  Kalam_400Regular,
  Kalam_700Bold,
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
};

export type FontKey = 'caveat' | 'kalam' | 'fredoka' | 'nunito';

const files: Record<FontKey, [number, string][]> = {
  caveat: [[500, 'Caveat_500Medium'], [600, 'Caveat_600SemiBold'], [700, 'Caveat_700Bold']],
  kalam: [[300, 'Kalam_300Light'], [400, 'Kalam_400Regular'], [700, 'Kalam_700Bold']],
  fredoka: [[500, 'Fredoka_500Medium'], [600, 'Fredoka_600SemiBold']],
  nunito: [[400, 'Nunito_400Regular'], [600, 'Nunito_600SemiBold'], [700, 'Nunito_700Bold'], [800, 'Nunito_800ExtraBold']],
};

/**
 * React Native'de özel yazı tipinde kalınlık, dosya adıyla seçilir.
 * Bu yardımcı en yakın kalınlığın dosya adını döndürür.
 */
export function fontFamily(key: FontKey, weight = 400): string {
  const list = files[key] ?? files.nunito;
  let best = list[0];
  for (const item of list) {
    if (Math.abs(item[0] - weight) < Math.abs(best[0] - weight)) best = item;
  }
  return best[1];
}

// Arayüz artık tek, modern bir sans-serif kullanır (Plus Jakarta Sans).
// Defter sayfalarının yazı tipleri (Caveat, Kalam, Fredoka, Nunito) bundan bağımsızdır.
export const ui = {
  display: 'PlusJakartaSans_800ExtraBold',
  heading: 'PlusJakartaSans_700Bold',
  headingMedium: 'PlusJakartaSans_600SemiBold',
  body: 'PlusJakartaSans_400Regular',
  bodySemi: 'PlusJakartaSans_500Medium',
  bodyBold: 'PlusJakartaSans_600SemiBold',
  bodyHeavy: 'PlusJakartaSans_700Bold',
  hand: fontFamily('caveat', 700),
};

/** Düzenleyicide seçilebilen sayfa yazı tipleri. */
export const pageFontOptions: { key: FontKey; label: string; weight: number }[] = [
  { key: 'caveat', label: 'El yazısı', weight: 700 },
  { key: 'kalam', label: 'Defter', weight: 400 },
  { key: 'fredoka', label: 'Yuvarlak', weight: 600 },
  { key: 'nunito', label: 'Sade', weight: 600 },
];
