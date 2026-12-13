import type { PageElement } from '@/domain/types';

/**
 * Ekranlar arasında büyük veri (ör. fotoğraf) taşımak için bellek içi el değiştirme.
 * Adres çubuğuna fotoğraf koymamak için kullanılır. Düzenleyici açılışta bir kez alır.
 */
let pending: PageElement[] = [];

export function handOff(els: PageElement[]) {
  pending = els;
}

export function takeHandOff(): PageElement[] {
  const out = pending;
  pending = [];
  return out;
}
