import { Share } from 'react-native';

/** Mobil: yedek metnini paylaşım menüsüyle verir (Dosyalar'a kaydet, e-posta vb.). */
export async function saveBackup(json: string): Promise<boolean> {
  const r = await Share.share({ message: json, title: 'Sana Kalsın yedeği' });
  return r.action === Share.sharedAction;
}

/** Mobilde yedekten geri yükleme sonraki sürümde (belge seçici ile) gelecek. */
export async function openBackup(): Promise<string | null> {
  return null;
}

export const canOpenBackup = false;
