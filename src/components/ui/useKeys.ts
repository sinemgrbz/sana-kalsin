import { useEffect } from 'react';
import { Platform } from 'react-native';

/** Web'de klavye kısayolları (ör. ← → ile sayfa çevirme). Mobilde hiçbir şey yapmaz. */
export function useKeys(map: Record<string, () => void>, enabled = true) {
  useEffect(() => {
    if (Platform.OS !== 'web' || !enabled || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      const k = (e.metaKey || e.ctrlKey ? 'mod+' : '') + (e.shiftKey ? 'shift+' : '') + e.key.toLowerCase();
      const fn = map[k];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}
