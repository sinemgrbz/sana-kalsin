import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ageAt, ageLabel, formatLong, monthGrid } from '@/domain/dates';
import { scaleElement } from '@/domain/elements';
import { bookSequence, bookSpreads, createPage, groupPages, resolveText } from '@/domain/pages';
import { initialData, importJson, exportJson, withoutSamples } from '@/data/initial';
import { SAMPLE_BIRTH_DATE, sampleBooks, samplePages } from '@/data/seed';
const sampleData = () => ({ ...initialData(), profile: { ...initialData().profile, birthDate: SAMPLE_BIRTH_DATE }, pages: samplePages.map((p) => ({ ...p })), books: sampleBooks.map((b) => ({ ...b })) });

test('yaş: ay ve gün', () => {
  assert.deepEqual(ageAt('2026-05-14', '2026-12-13'), { months: 6, days: 29 });
  assert.deepEqual(ageAt('2026-05-14', '2026-06-14'), { months: 1, days: 0 });
  assert.equal(ageAt('2026-05-14', '2026-05-01'), null);
  assert.equal(ageLabel(ageAt('2026-05-14', '2026-05-14')), 'doğduğu gün');
  assert.equal(ageLabel(ageAt('2026-05-14', '2027-07-20')), '1 yaşında, 2 aylık');
  assert.equal(ageLabel({ months: 3, days: 0 }), '3 aylık');
});

test('ay sonu taşması: 31 Ocak doğumlu, 1 Mart', () => {
  assert.deepEqual(ageAt('2026-01-31', '2026-03-01'), { months: 1, days: 1 });
});

test('tarih biçimi ve takvim ızgarası', () => {
  assert.equal(formatLong('2026-12-13'), '13 Aralık 2026');
  const g = monthGrid('2026-12-01');
  assert.equal(g.length % 7, 0);
  assert.equal(g.filter(Boolean).length, 31);
  assert.equal(g.indexOf('2026-12-01'), 1); // 1 Aralık 2026 salı
});

test('bağlı metinler sayfa tarihinden hesaplanır', () => {
  const p = createPage('rakam', '2026-11-14');
  const num = p.els.find((e) => e.t === 'num');
  assert.ok(num && num.t === 'num');
  assert.equal(resolveText(num, p, '2026-05-14'), '6');
  const date = p.els.find((e) => e.t === 'body' && e.bind === 'date');
  assert.ok(date && date.t === 'body');
  assert.equal(resolveText(date, p, '2026-05-14'), '14 Kasım 2026 · 6 aylık');
});

test('şablondan sayfa: yeni kimlikler, taslak', () => {
  const a = createPage('portre', '2026-12-13');
  const b = createPage('portre', '2026-12-13');
  assert.notEqual(a.id, b.id);
  assert.notEqual(a.els[0].id, b.els[0].id);
  assert.equal(a.status, 'draft');
  assert.ok(a.els.length > 2);
});

test('gruplama: ay', () => {
  const d = sampleData();
  const g = groupPages(d.pages, 'month', d.profile.birthDate);
  assert.equal(g.reduce((n, x) => n + x.pages.length, 0), d.pages.length);
  assert.ok(g[0].key >= g[g.length - 1].key, 'yeniden eskiye');
});

test('kitap: sıra ve açık kitap çiftleri', () => {
  const d = sampleData();
  const book = d.books[0];
  const seq = bookSequence(book, d.pages);
  assert.equal(seq[0].kind, 'cover');
  assert.equal(seq[seq.length - 1].kind, 'back');
  const spreads = bookSpreads(seq);
  assert.equal(spreads[0].left, null);
  assert.equal(spreads[spreads.length - 1].right, null);
  const pagesShown = spreads.flatMap((s) => [s.left, s.right]).filter((s) => s && s.kind === 'page').length;
  assert.equal(pagesShown, seq.length - 2);
});

test('öğe ölçekleme oranı korur', () => {
  const s = scaleElement({ id: 'a', t: 'sticker', kind: 'star', x: 0, y: 0, w: 100, h: 80 }, 1.5);
  assert.ok(s.t === 'sticker' && s.w === 150 && s.h === 120);
});

test('yedek: dışa aktar / geri yükle', () => {
  const d = sampleData();
  const back = importJson(exportJson(d));
  assert.deepEqual(back, d);
  assert.equal(importJson('{"x":1}'), null);
  assert.equal(importJson('bozuk'), null);
});

test('ay dönümü: sıradaki dönüm ve kalan gün', async () => {
  const { nextMonthiversary, isMonthiversary } = await import('@/domain/dates');
  assert.deepEqual(nextMonthiversary('2026-05-14', '2026-12-13'), { months: 7, date: '2026-12-14', daysLeft: 1, progress: 29 / 30 });
  assert.equal(nextMonthiversary('2026-05-14', '2026-12-14')?.date, '2027-01-14');
  assert.equal(nextMonthiversary('2026-01-31', '2026-02-10')?.date, '2026-02-28');
  assert.equal(isMonthiversary('2026-05-14', '2026-12-14'), true);
  assert.equal(isMonthiversary('2026-05-14', '2026-05-14'), false);
});

test('hafta başlangıcı ve gün ekleme', async () => {
  const { addDays, weekStart } = await import('@/domain/dates');
  assert.equal(weekStart('2026-12-15'), '2026-12-14'); // salı → pazartesi
  assert.equal(weekStart('2026-12-20'), '2026-12-14'); // pazar → aynı haftanın pazartesisi
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
});

test('örnekler defterde durmaz', () => {
  assert.equal(initialData().pages.length, 0);
  const own = { ...samplePages[0], id: 'mine', sample: false };
  const d = withoutSamples({ ...sampleData(), pages: [...samplePages, own] });
  assert.deepEqual(d.pages.map((p) => p.id), ['mine']);
  assert.equal(d.books.length, 0);
});
