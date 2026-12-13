import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddToBookSheet } from '@/book/BookSheets';
import { Body, Button, H1, IconButton, Row, Sheet, Small } from '@/components/ui/kit';
import { useKeys } from '@/components/ui/useKeys';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, formatLong } from '@/domain/dates';
import { duplicatePage, sortByDate, TYPE_LABELS } from '@/domain/pages';
import { useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { paperShadow } from '@/page/PageThumb';
import { ui } from '@/theme/fonts';
import { colors, PAGE_H, PAGE_W } from '@/theme/tokens';

export default function PageView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const L = useLayout();
  const insets = useSafeAreaInsets();
  const store = useStore();
  const birth = store.data.profile.birthDate;
  const [sheet, setSheet] = useState<'' | 'actions' | 'delete' | 'book'>('');

  const seq = useMemo(() => sortByDate(store.saved, 'asc'), [store.saved]);
  const idx = seq.findIndex((p) => p.id === id);
  const page = idx >= 0 ? seq[idx] : store.page(String(id));

  const go = (d: number) => {
    const n = seq[idx + d];
    if (n) router.replace(`/sayfa/${n.id}`);
  };
  const close = () => (router.canGoBack() ? router.back() : router.replace('/defter'));
  useKeys({ arrowleft: () => go(-1), arrowright: () => go(1), escape: close, e: () => page && router.push(`/duzenle/${page.id}`) });

  const latest = useRef(go);
  latest.current = go;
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

  if (!page) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 }}>
        <Body>Bu sayfa bulunamadı.</Body>
        <Button label="Deftere dön" onPress={() => router.replace('/defter')} />
      </View>
    );
  }

  const wide = L.isWide;
  const panelW = wide ? 320 : 0;
  const availW = (wide ? L.width - (L.size === 'expanded' ? 248 : 88) - panelW - 96 : L.width - 16);
  const availH = L.height - insets.top - (wide ? 96 : 210 + insets.bottom);
  const pw = Math.max(200, Math.min(availW, (availH * PAGE_W) / PAGE_H, wide ? 620 : 9999));

  const age = ageLabel(ageAt(birth, page.date));
  const actions = (
    <View>
      {wide ? null : <Row icon="pen" label="Düzenle" onPress={() => router.push(`/duzenle/${page.id}`)} />}
      <Row
        icon="copy"
        label="Sayfayı çoğalt"
        onPress={() => {
          const copy = duplicatePage(page);
          store.savePage(copy);
          setSheet('');
          store.flash('Kopyası deftere eklendi');
          router.replace(`/sayfa/${copy.id}`);
        }}
      />
      <Row icon="books" label="Kitaba ekle" onPress={() => setSheet('book')} />
      <Row icon="trash" label="Sil" danger onPress={() => setSheet('delete')} />
    </View>
  );

  const pageView = (
    <View {...swipe.panHandlers} style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
      <View style={[paperShadow, { shadowRadius: 24, shadowOpacity: 0.18, shadowOffset: { width: 0, height: 14 } }]}>
        <PageCanvas page={page} width={Math.round(pw)} birth={birth} label={`${page.title || TYPE_LABELS[page.type]}, ${formatLong(page.date)}`} />
      </View>
    </View>
  );

  const sheets = (
      <>
        <Sheet open={sheet === 'actions'} onClose={() => setSheet('')} title={page.title || TYPE_LABELS[page.type]}>
          {actions}
        </Sheet>
        <Sheet open={sheet === 'delete'} onClose={() => setSheet('')} title="Sayfa silinsin mi?">
          <Body color={colors.ink3}>Bu sayfa defterden ve eklendiği kitaplardan kaldırılır. Geri alınamaz.</Body>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Button label="Vazgeç" kind="secondary" grow onPress={() => setSheet('')} />
            <Button
              label="Sil"
              grow
              onPress={() => {
                store.deletePage(page.id);
                setSheet('');
                store.flash('Sayfa silindi');
                router.replace('/defter');
              }}
            />
          </View>
        </Sheet>
        <AddToBookSheet open={sheet === 'book'} onClose={() => setSheet('')} pageIds={[page.id]} />
      </>
    );

  if (wide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
        <View style={{ flex: 1, padding: 40, paddingTop: 28 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IconButton icon="back" label="Geri" onPress={close} tone="soft" />
            <Small style={{ marginLeft: 6 }}>
              {idx + 1} / {seq.length} · ← → ile sayfa çevir
            </Small>
          </View>
          {pageView}
        </View>
        <View style={[styles.panel, { width: panelW }]}>
          <Small style={{ fontFamily: ui.bodyHeavy, color: colors.cherry }}>{TYPE_LABELS[page.type]}{page.sample ? ' · örnek' : ''}</Small>
          <H1 style={{ marginTop: 6 }}>{page.title || TYPE_LABELS[page.type]}</H1>
          <Body style={{ marginTop: 8 }}>{formatLong(page.date)}</Body>
          <Small>{age}</Small>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
            <Button label="Düzenle" icon="pen" grow onPress={() => router.push(`/duzenle/${page.id}`)} />
          </View>
          <View style={{ marginTop: 12 }}>{actions}</View>
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button label="Önceki" kind="secondary" grow disabled={idx <= 0} onPress={() => go(-1)} />
            <Button label="Sonraki" kind="secondary" grow disabled={idx >= seq.length - 1} onPress={() => go(1)} />
          </View>
        </View>
        {sheets}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View style={styles.top}>
        <IconButton icon="close" label="Kapat" onPress={close} tone="soft" />
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: ui.bodyBold, fontSize: 15, color: colors.ink }}>{formatLong(page.date)}</Text>
          <Small>{age}</Small>
        </View>
        <IconButton icon="more" label="Sayfa işlemleri" onPress={() => setSheet('actions')} tone="soft" />
      </View>
      {pageView}
      <View style={[styles.bottom, { paddingBottom: 16 + insets.bottom }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: ui.heading, fontSize: 21, color: colors.ink }} numberOfLines={1}>
            {page.title || TYPE_LABELS[page.type]}
          </Text>
          <Small>
            {TYPE_LABELS[page.type]} · {idx + 1} / {seq.length}
          </Small>
        </View>
        <Button label="Düzenle" kind="secondary" size="sm" onPress={() => router.push(`/duzenle/${page.id}`)} />
        <IconButton icon="next" label="Sonraki sayfa" tone="solid" onPress={() => go(1)} disabled={idx >= seq.length - 1} />
      </View>
      {sheets}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 12 },
  panel: { paddingHorizontal: 28, paddingTop: 40, paddingBottom: 28, borderLeftWidth: 1, borderLeftColor: colors.line },
});
