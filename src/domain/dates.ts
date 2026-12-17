/** Tarih ve yaş yardımcıları. Saf fonksiyonlar: hem web hem mobilde aynen çalışır. */

export const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

type YMD = { y: number; m: number; d: number };

export function parse(iso: string): YMD {
  const [y, m, d] = (iso || '').split('-').map((n) => parseInt(n, 10));
  return { y: y || 0, m: m || 0, d: d || 0 };
}

export function toIso(t: Date): string {
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

export function todayIso(): string {
  return toIso(new Date());
}

/** 14 Mayıs 2026 */
export function formatLong(iso: string): string {
  const x = parse(iso);
  if (!x.y || !x.m || !x.d) return '';
  return `${x.d} ${MONTHS[x.m - 1]} ${x.y}`;
}

/** 14 Mayıs */
export function formatShort(iso: string): string {
  const x = parse(iso);
  if (!x.y || !x.m || !x.d) return '';
  return `${x.d} ${MONTHS[x.m - 1]}`;
}

export function weekdayOf(iso: string): string {
  const x = parse(iso);
  return WEEKDAYS[new Date(x.y, x.m - 1, x.d).getDay()];
}

export type Age = { months: number; days: number };

/**
 * Doğum tarihinden verilen güne kadar geçen tam ay ve gün. Doğumdan önceyse null.
 * Ay dönümü, ayın son gününe sıkıştırılır (31 Ocak doğumlu için Şubat dönümü 28/29 Şubat).
 */
export function ageAt(birth: string, date: string): Age | null {
  const B = parse(birth);
  const D = parse(date);
  if (!B.y || !D.y || !B.m || !D.m) return null;
  if (D.y * 10000 + D.m * 100 + D.d < B.y * 10000 + B.m * 100 + B.d) return null;
  const anniversary = (months: number) => {
    const y = B.y + Math.floor((B.m - 1 + months) / 12);
    const m = ((B.m - 1 + months) % 12) + 1;
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Date.UTC(y, m - 1, Math.min(B.d, last));
  };
  const target = Date.UTC(D.y, D.m - 1, D.d);
  let months = (D.y - B.y) * 12 + (D.m - B.m);
  while (months > 0 && anniversary(months) > target) months -= 1;
  const days = Math.round((target - anniversary(months)) / 86400000);
  return { months, days };
}

/** "6 aylık 29 günlük", "1 yaşında, 2 aylık" … */
export function ageLabel(a: Age | null): string {
  if (!a) return 'doğmadan önce';
  if (a.months >= 12) {
    const y = Math.floor(a.months / 12);
    const mm = a.months % 12;
    return `${y} yaşında${mm ? `, ${mm} aylık` : ''}`;
  }
  if (a.months === 0) return a.days === 0 ? 'doğduğu gün' : `${a.days} günlük`;
  return `${a.months} aylık${a.days ? ` ${a.days} günlük` : ''}`;
}

/** "7. ay" ya da "12. gün" */
export function ageShort(a: Age | null): string {
  if (!a) return '';
  return a.months >= 1 ? `${a.months}. ay` : `${a.days}. gün`;
}

export function addMonths(iso: string, delta: number): string {
  const x = parse(iso);
  const t = new Date(x.y, x.m - 1 + delta, 1);
  return toIso(t);
}

/** Pazartesi başlayan ay ızgarası. Boş hücreler null. */
export function monthGrid(iso: string): (string | null)[] {
  const x = parse(iso);
  const first = new Date(x.y, x.m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(x.y, x.m, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= count; d++) cells.push(toIso(new Date(x.y, x.m - 1, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** Doğumdan `months` ay sonraki ay dönümü (ay sonuna sıkıştırılır). */
export function monthiversary(birth: string, months: number): string {
  const B = parse(birth);
  const y = B.y + Math.floor((B.m - 1 + months) / 12);
  const m = ((B.m - 1 + months) % 12) + 1;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${y}-${String(m).padStart(2, '0')}-${String(Math.min(B.d, last)).padStart(2, '0')}`;
}

/** Bir sonraki ay dönümü: kaçıncı ay, tarihi, kalan gün ve iki dönüm arasındaki ilerleme (0–1). */
export function nextMonthiversary(birth: string, today: string): { months: number; date: string; daysLeft: number; progress: number } | null {
  const a = ageAt(birth, today);
  if (!a) return null;
  const prev = monthiversary(birth, a.months);
  const date = monthiversary(birth, a.months + 1);
  const ms = (iso: string) => {
    const x = parse(iso);
    return Date.UTC(x.y, x.m - 1, x.d);
  };
  const span = Math.round((ms(date) - ms(prev)) / 86400000);
  const daysLeft = Math.round((ms(date) - ms(today)) / 86400000);
  return { months: a.months + 1, date, daysLeft, progress: span ? (span - daysLeft) / span : 0 };
}

/** Verilen gün bir ay dönümü mü? (Doğum günü dahil değil.) */
export function isMonthiversary(birth: string, iso: string): boolean {
  const a = ageAt(birth, iso);
  return !!a && a.months > 0 && a.days === 0;
}

export function addDays(iso: string, n: number): string {
  const x = parse(iso);
  return toIso(new Date(x.y, x.m - 1, x.d + n));
}

/** Verilen günün içinde olduğu haftanın pazartesisi. */
export function weekStart(iso: string): string {
  const x = parse(iso);
  const wd = (new Date(x.y, x.m - 1, x.d).getDay() + 6) % 7;
  return addDays(iso, -wd);
}
