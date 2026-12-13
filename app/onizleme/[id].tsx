import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { PanResponder, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookLeaf, bookHeight } from '@/book/BookParts';
import { Body, Button, IconButton, Segmented, Small } from '@/components/ui/kit';
import { useKeys } from '@/components/ui/useKeys';
import { useStore } from '@/data/store';
import { bookSequence, bookSpreads, FORMAT_LABELS, type Slot } from '@/domain/pages';
import { useLayout } from '@/layout/useLayout';
import { ui } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

const slotLabel = (s: Slot | null) => (!s ? '' : s.kind === 'cover' ? 'Ön kapak' : s.kind === 'back' ? 'Arka kapak' : s.kind === 'end' ? 'Kapanış' : `Sayfa ${s.no}`);

export default function Preview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const L = useLayout(false);
  const insets = useSafeAreaInsets();
  const store = useStore();
  const book = store.book(String(id));
  const [mode, setMode] = useState<'single' | 'double'>(L.width >= 900 ? 'double' : 'single');
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);

  const seq = useMemo(() => (book ? bookSequence(book, store.data.pages) : []), [book, store.data.pages]);
  const spreads = useMemo(() => bookSpreads(seq), [seq]);
  const count = mode === 'double' ? spreads.length : seq.length;
  const i = Math.min(idx, count - 1);
  const close = () => (router.canGoBack() ? router.back() : router.replace(`/kitaplar/${id}`));
  const turn = (d: number) => setIdx((x) => Math.max(0, Math.min(count - 1, Math.min(x, count - 1) + d)));
  useKeys({ arrowleft: () => turn(-1), arrowright: () => turn(1), escape: close });

  const latest = useRef(turn);
  latest.current = turn;
  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_e, g) => {
          if (g.dx < -50) latest.current(1);
          else if (g.dx > 50) latest.current(-1);
        },
      }),
    [],
  );

  if (!book) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Body>Kitap bulunamadı.</Body>
        <Button label="Kitaplarım" onPress={() => router.replace('/kitaplar')} />
      </View>
    );
  }

  const birth = store.data.profile.birthDate;
  const ratio = FORMAT_LABELS[book.format].ratio;
  const topH = 64 + insets.top;
  const bottomH = 84 + insets.bottom;
  const availH = L.height - topH - bottomH - 40;
  const availW = L.width - (L.isCompact ? 24 : 96);
  let label: string;
  let stage: React.ReactNode;

  if (mode === 'double') {
    const sp = spreads[i];
    const leafW = Math.floor(Math.min(availW / 2, availH / ratio));
    const h = bookHeight(book, leafW);
    label = [slotLabel(sp.left), slotLabel(sp.right)].filter(Boolean).join(' · ');
    stage = (
      <View style={[styles.spread, { width: leafW * 2, height: h }]}>
        <View style={{ width: leafW, height: h }}>{sp.left ? <BookLeaf book={book} slot={sp.left} width={leafW} birth={birth} side="left" /> : null}</View>
        <View style={{ width: leafW, height: h }}>{sp.right ? <BookLeaf book={book} slot={sp.right} width={leafW} birth={birth} side="right" /> : null}</View>
      </View>
    );
  } else {
    const slot = seq[i];
    const fit = Math.floor(Math.min(availW, availH / ratio, 640));
    const w = zoom ? Math.floor(fit * 1.9) : fit;
    label = slotLabel(slot);
    const leaf = (
      <View style={styles.leafShadow}>
        <BookLeaf book={book} slot={slot} width={w} birth={birth} />
      </View>
    );
    stage = zoom ? (
      <ScrollView style={{ alignSelf: 'stretch' }} contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
        <ScrollView horizontal contentContainerStyle={{ paddingHorizontal: 20 }}>
          {leaf}
        </ScrollView>
      </ScrollView>
    ) : (
      leaf
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.desk }}>
      <View style={[styles.top, { paddingTop: insets.top, height: topH }]}>
        <IconButton icon="close" label="Kapat" onPress={close} tone="soft" />
        <Text numberOfLines={1} style={styles.title}>
          {book.title}
        </Text>
        {!L.isCompact ? (
          <Segmented
            label="Görünüm"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setIdx(0);
              setZoom(false);
            }}
            options={[
              { value: 'single', label: 'Tek sayfa' },
              { value: 'double', label: 'Açık kitap' },
            ]}
            style={{ width: 260 }}
          />
        ) : null}
        <IconButton icon="zoom" label={zoom ? 'Sığdır' : 'Yakınlaştır'} onPress={() => setZoom((z) => !z)} disabled={mode === 'double'} tone="soft" />
      </View>
      {L.isCompact ? (
        <View style={{ paddingHorizontal: 20 }}>
          <Segmented
            label="Görünüm"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setIdx(0);
              setZoom(false);
            }}
            options={[
              { value: 'single', label: 'Tek sayfa' },
              { value: 'double', label: 'Açık kitap' },
            ]}
          />
        </View>
      ) : null}
      <View {...swipe.panHandlers} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {stage}
      </View>
      <View style={[styles.bottom, { paddingBottom: 14 + insets.bottom }]}>
        <IconButton icon="back" label="Önceki" onPress={() => turn(-1)} disabled={i <= 0} tone="soft" size={48} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={{ fontFamily: ui.bodyHeavy, fontSize: 14, color: colors.ink }}>{label}</Text>
          <Small>
            {i + 1} / {count} · {FORMAT_LABELS[book.format].label} {FORMAT_LABELS[book.format].dims}
            {L.isCompact ? '' : ' · ← → ile çevir'}
          </Small>
        </View>
        <IconButton icon="next" label="Sonraki" onPress={() => turn(1)} disabled={i >= count - 1} tone="soft" size={48} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  title: { flex: 1, fontFamily: ui.heading, fontSize: 18, color: colors.ink, textAlign: 'center' },
  bottom: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, gap: 12 },
  spread: {
    flexDirection: 'row',
    shadowColor: '#2B2724',
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 14 },
    elevation: 6,
    backgroundColor: 'transparent',
  },
  leafShadow: {
    shadowColor: '#2B2724',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
    backgroundColor: '#FFFFFF',
  },
});
