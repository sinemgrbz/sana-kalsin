import { memo } from 'react';
import { Text, View } from 'react-native';
import { FamilyArt, StickerArt } from '@/art/Art';
import { FORMAT_LABELS, type Slot } from '@/domain/pages';
import type { Book, CoverColor } from '@/domain/types';
import { fontFamily, ui } from '@/theme/fonts';
import { colors, PAGE_H, PAGE_W } from '@/theme/tokens';
import { PageCanvas } from '@/page/PageCanvas';

/** Kapak renkleri: [zemin, yazı, vurgu] */
export const COVER_COLORS: Record<CoverColor, { bg: string; ink: string; accent: string; label: string }> = {
  cherry: { bg: colors.cherry, ink: '#FFFFFF', accent: colors.butter, label: 'Kiraz' },
  butter: { bg: colors.butter, ink: colors.ink, accent: colors.cherry, label: 'Tereyağı' },
  cream: { bg: colors.cream, ink: colors.ink, accent: colors.cherry, label: 'Krem' },
  paper: { bg: '#FBF8F2', ink: colors.ink, accent: colors.cherry, label: 'Kâğıt' },
  ink: { bg: colors.ink, ink: colors.warmWhite, accent: colors.butter, label: 'Mürekkep' },
};

export function bookHeight(book: Pick<Book, 'format'>, width: number) {
  return Math.round(width * FORMAT_LABELS[book.format].ratio);
}

/** Kitap kapağı. 300 birim genişlikte tasarlandı, `width`e ölçeklenir. */
export const Cover = memo(function Cover({ book, width, back }: { book: Book; width: number; back?: boolean }) {
  const k = width / 300;
  const h = bookHeight(book, width);
  const col = COVER_COLORS[book.cover.color] ?? COVER_COLORS.cherry;
  const kare = book.format === 'kare';
  const long = book.title.length > 22;
  const scene = book.cover.scene ?? 'kucak';
  const titleStyle = { fontFamily: ui.heading, color: col.ink, letterSpacing: -0.5 * k };
  const subStyle = { fontFamily: ui.bodySemi, color: col.ink, opacity: 0.9, fontSize: 13 * k, lineHeight: 18 * k };

  if (back) {
    return (
      <View style={{ width, height: h, backgroundColor: col.bg, alignItems: 'center', justifyContent: 'center', gap: 12 * k, padding: 24 * k }}>
        <FamilyArt kind={scene} width={110 * k} height={92 * k} bare />
        <Text style={[titleStyle, { fontSize: 18 * k, lineHeight: 22 * k, textAlign: 'center' }]}>Biriktir. Resmet. Kitaplaştır.</Text>
        <Text style={[subStyle, { fontSize: 12 * k, textAlign: 'center' }]}>{book.title} · Sana Kalsın</Text>
      </View>
    );
  }

  if (book.cover.style === 'foto') {
    const ph = Math.round(h * 0.64);
    return (
      <View style={{ width, height: h, backgroundColor: col.bg, overflow: 'hidden' }}>
        <View style={{ height: ph, alignItems: 'center', justifyContent: 'flex-end', paddingTop: 16 * k }}>
          <FamilyArt kind={scene} width={width * 0.86} height={ph - 16 * k} bare />
        </View>
        <View style={{ flex: 1, paddingHorizontal: 22 * k, justifyContent: 'center', gap: 6 * k }}>
          <Text style={[titleStyle, { fontSize: (long ? 24 : 30) * k, lineHeight: (long ? 26 : 32) * k }]}>{book.title}</Text>
          {book.sub ? <Text style={subStyle}>{book.sub}</Text> : null}
        </View>
      </View>
    );
  }

  if (book.cover.style === 'rakam') {
    return (
      <View style={{ width, height: h, backgroundColor: col.bg, padding: 22 * k, overflow: 'hidden' }}>
        <Text style={{ fontFamily: fontFamily('fredoka', 600), fontSize: (kare ? 150 : 200) * k, lineHeight: (kare ? 132 : 176) * k, color: col.accent, letterSpacing: -6 * k }}>
          {book.cover.num || '1'}
        </Text>
        <View style={{ position: 'absolute', right: 14 * k, top: (kare ? 26 : 46) * k }}>
          <StickerArt kind="star" width={36 * k} height={30 * k} />
        </View>
        <View style={{ flex: 1 }} />
        <Text style={[titleStyle, { fontSize: (long ? 24 : 30) * k, lineHeight: (long ? 26 : 32) * k }]}>{book.title}</Text>
        {book.sub ? <Text style={[subStyle, { marginTop: 8 * k }]}>{book.sub}</Text> : null}
      </View>
    );
  }

  const circle = (kare ? 150 : 196) * k;
  return (
    <View style={{ width, height: h, backgroundColor: col.bg, paddingHorizontal: 24 * k, paddingVertical: 26 * k, overflow: 'hidden' }}>
      <Text style={{ fontFamily: ui.bodyHeavy, fontSize: 11 * k, letterSpacing: 1.8 * k, color: col.ink, opacity: 0.85 }}>SANA KALSIN</Text>
      <Text style={[titleStyle, { marginTop: 14 * k, fontSize: (long ? 30 : 38) * k, lineHeight: (long ? 32 : 40) * k }]}>{book.title}</Text>
      {book.sub ? <Text style={[subStyle, { marginTop: 8 * k, fontSize: 14 * k }]}>{book.sub}</Text> : null}
      {book.cover.hand ? (
        <Text style={{ marginTop: 4 * k, fontFamily: fontFamily('caveat', 600), fontSize: 24 * k, color: col.accent }}>{book.cover.hand}</Text>
      ) : null}
      <View style={{ position: 'absolute', right: 6 * k, bottom: 6 * k }}>
        <FamilyArt kind={scene} width={circle} height={circle} bare />
      </View>
    </View>
  );
});

/** Kitaptaki tek bir yaprak: kapak, sayfa, arka kapak ya da kapanış. */
export const BookLeaf = memo(function BookLeaf({
  book,
  slot,
  width,
  birth,
  side,
}: {
  book: Book;
  slot: Slot;
  width: number;
  birth: string;
  side?: 'left' | 'right';
}) {
  const h = bookHeight(book, width);
  if (slot.kind === 'cover') return <Cover book={book} width={width} />;
  if (slot.kind === 'back') return <Cover book={book} width={width} back />;
  const k = width / 300;
  const gutter = side ? (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 18 * k,
        [side === 'left' ? 'right' : 'left']: 0,
        backgroundColor: 'rgba(37,34,31,0.05)',
      }}
    />
  ) : null;

  if (slot.kind === 'end') {
    return (
      <View style={{ width, height: h, backgroundColor: '#FFFDF9', alignItems: 'center', justifyContent: 'center', gap: 6 * k }}>
        <StickerArt kind="star" width={64 * k} height={52 * k} />
        <Text style={{ fontFamily: fontFamily('caveat', 700), fontSize: 26 * k, color: '#2B2724' }}>sen büyürken biriktirdiklerim</Text>
        <Text style={{ fontFamily: ui.body, fontSize: 11 * k, color: '#6B655E' }}>devamı bir sonraki kitapta</Text>
        {gutter}
      </View>
    );
  }

  // Sayfa, kitabın yüksekliğine sığdırılır; sayfanın kâğıt rengi tüm yaprağı kaplar.
  const pw = Math.min(width, (h * PAGE_W) / PAGE_H);
  const no = book.numbers ? String(slot.no) : '';
  return (
    <View style={{ width, height: h, backgroundColor: slot.page.bg || '#FFFDF9', alignItems: 'center', overflow: 'hidden' }}>
      <PageCanvas page={slot.page} width={pw} birth={birth} />
      {gutter}
      {no ? (
        <Text
          style={{
            position: 'absolute',
            bottom: 8 * k,
            [side === 'left' ? 'left' : 'right']: 14 * k,
            fontFamily: ui.bodyBold,
            fontSize: 10 * k,
            color: '#8A847D',
          }}
        >
          {no}
        </Text>
      ) : null}
    </View>
  );
});


/** Kitap gölgesi: sırt solda, köşeler sağda yuvarlak. */
export const bookShadow = {
  borderTopLeftRadius: 3,
  borderBottomLeftRadius: 3,
  borderTopRightRadius: 10,
  borderBottomRightRadius: 10,
  overflow: 'hidden' as const,
  shadowColor: '#25221F',
  shadowOpacity: 0.28,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 10 },
  elevation: 5,
};
