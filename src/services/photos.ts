import * as ImagePicker from 'expo-image-picker';

export type PickedPhoto = { uri: string; aspect: number };

/**
 * Galeriden fotoğraf seçer. Fotoğraf hiçbir sunucuya gönderilmez.
 * Mobil: şimdilik seçilen dosyanın adresi saklanır.
 * TODO (mobil sürüm): dosyayı expo-file-system ile uygulama klasörüne kopyala,
 * böylece galeriden silinse de defterde kalır.
 */
export async function pickPhoto(): Promise<PickedPhoto | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85, allowsMultipleSelection: false });
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  return { uri: a.uri, aspect: a.width && a.height ? a.width / a.height : 1.3 };
}
