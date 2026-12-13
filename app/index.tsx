import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FamilyArt } from '@/art/Art';
import { Body, Button, IconButton, Screen, SectionHeader, Small, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, formatLong, formatShort, todayIso, weekdayOf } from '@/domain/dates';
import { createPage, sortByDate, TYPE_LABELS } from '@/domain/pages';
import type { Page } from '@/domain/types';
import { gridFor, useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { PageThumb, paperShadow } from '@/page/PageThumb';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

export default function Today() {
  const router = useRouter();
  const L = useLayout();
  const store = useStore();
  const { profile } = store.data;
  const today = todayIso();
  const age = ageAt(profile.birthDate, today);
  const [quick, setQuick] = useState('');

  const todays = store.saved.filter((p) => p.date === today);
  const recent = sortByDate(store.saved).slice(0, L.isCompact ? 8 : 10);
  const wide = L.size === 'expanded';
  const sideW = 340;
  const mainW = wide ? L.contentWidth - sideW - 40 : L.contentWidth;
  const thumb = L.isCompact ? 128 : gridFor(mainW, 150, 20, 2, 6).item;

  const saveQuick = () => {
    const text = quick.trim();
    if (!text) return;
    const p = createPage('not', today);
    const main = p.els.find((e) => e.t === 'body' && !e.bind);
    if (main && main.t === 'body') main.text = text;
    store.savePage({ ...p, title: text.split(/[.!?\n]/)[0].slice(0, 40), status: 'saved' });
    setQuick('');
    store.flash('Not bugünün sayfalarına eklendi');
  };

  const open = (p: Page) => router.push(`/sayfa/${p.id}`);

  const header = (
    <View style={styles.topRow}>
      {L.isCompact ? <Text style={styles.brand}>sana kalsın</Text> : <Text style={styles.dateBig}>{weekdayOf(today)}, {formatLong(today)}</Text>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {L.isCompact ? <Small style={{ fontFamily: ui.bodyBold, color: colors.ink }}>{weekdayOf(today)}, {formatShort(today)}</Small> : null}
        {L.isCompact ? <IconButton icon="settings" label="Ayarlar" onPress={() => router.push('/ayarlar')} size={40} /> : null}
      </View>
    </View>
  );

  const hero = (
    <View style={[styles.hero, wide ? { paddingVertical: 30, paddingHorizontal: 34 } : null]}>
      <View style={{ flex: 1, gap: 10, justifyContent: 'center' }}>
        <Text style={[styles.heroName, wide ? { fontSize: 48, lineHeight: 50 } : null]}>{profile.childName}</Text>
        {wide ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
            <Text style={styles.heroNum}>{age ? age.months : 0}</Text>
            <View style={{ paddingBottom: 12 }}>
              <Text style={styles.heroUnit}>ay</Text>
              <Text style={styles.heroDays}>{age ? age.days : 0} gün</Text>
            </View>
          </View>
        ) : (
          <View style={styles.agePill}>
            <Text style={styles.agePillText}>{ageLabel(age)}</Text>
          </View>
        )}
      </View>
      <View style={[styles.heroArt, wide ? { width: 210, height: 210, borderRadius: 105 } : null]}>
        <FamilyArt kind="kucak" width={wide ? 202 : 108} height={wide ? 202 : 108} />
      </View>
    </View>
  );

  const quickCard = (
    <View style={styles.quick}>
      <Text nativeID="quick-label" style={styles.quickTitle}>
        Bugün ne oldu?
      </Text>
      <TextInput
        accessibilityLabelledBy="quick-label"
        accessibilityLabel="Bugün ne oldu?"
        value={quick}
        onChangeText={setQuick}
        placeholder="Bir cümle bile yeter…"
        placeholderTextColor={colors.muted}
        multiline
        style={styles.quickInput}
      />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Button label="Not olarak ekle" size="sm" onPress={saveQuick} disabled={!quick.trim()} />
        <Button label="Sayfa yap" size="sm" kind="secondary" icon="pen" onPress={() => router.push('/yeni')} />
      </View>
    </View>
  );

  const drafts = store.drafts.length ? (
    <View>
      <SectionHeader title="Yarım kalanlar" />
      <View style={{ gap: 10 }}>
        {store.drafts.slice(0, 4).map((d) => (
          <Touchable key={d.id} accessibilityRole="button" onPress={() => router.push(`/duzenle/${d.id}`)} hoverStyle={{ backgroundColor: '#E8E3D9' }} style={styles.draft}>
            <View style={[paperShadow, { shadowOpacity: 0 }]}>
              <PageCanvas page={d} width={52} birth={profile.birthDate} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.draftTitle} numberOfLines={1}>
                {d.title || TYPE_LABELS[d.type]}
              </Text>
              <Small>Taslak · {formatShort(d.date)}</Small>
            </View>
            <Text style={{ fontFamily: ui.bodyHeavy, fontSize: 14, color: colors.cherry }}>Devam et</Text>
          </Touchable>
        ))}
      </View>
    </View>
  ) : null;

  const strip = (list: Page[], w: number) =>
    L.isCompact ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -L.gutter }} contentContainerStyle={{ paddingHorizontal: L.gutter, gap: 14, paddingBottom: 8 }}>
        {list.map((p) => (
          <PageThumb key={p.id} page={p} width={w} birth={profile.birthDate} title={p.title || TYPE_LABELS[p.type]} sub={formatShort(p.date)} onPress={() => open(p)} />
        ))}
      </ScrollView>
    ) : (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
        {list.map((p) => (
          <PageThumb key={p.id} page={p} width={w} birth={profile.birthDate} title={p.title || TYPE_LABELS[p.type]} sub={formatShort(p.date)} onPress={() => open(p)} />
        ))}
      </View>
    );

  const todaySection = (
    <View>
      <SectionHeader title="Bugün" />
      {todays.length ? (
        strip(todays, L.isCompact ? 160 : thumb)
      ) : (
        <View style={styles.empty}>
          <Body color={colors.ink2}>Bugün henüz bir sayfa yok. İlk satırı sen yaz.</Body>
        </View>
      )}
    </View>
  );

  const recentSection = recent.length ? (
    <View>
      <SectionHeader title="Son sayfalar" action="Defter →" onAction={() => router.push('/defter')} />
      {strip(recent, thumb)}
    </View>
  ) : null;

  if (wide) {
    return (
      <Screen>
        {header}
        <View style={{ marginTop: 18 }}>{hero}</View>
        <View style={{ flexDirection: 'row', gap: 40, marginTop: 32, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, minWidth: 0, gap: 34 }}>
            {todaySection}
            {recentSection}
          </View>
          <View style={{ width: sideW, gap: 28 }}>
            {quickCard}
            {drafts}
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen max={760}>
      {header}
      <View style={{ marginTop: 12 }}>{hero}</View>
      <View style={{ marginTop: 20 }}>{quickCard}</View>
      <View style={{ marginTop: 28, gap: 28 }}>
        {todaySection}
        {drafts}
        {recentSection}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  brand: { fontFamily: ui.heading, fontSize: 21, color: colors.cherry, letterSpacing: -0.3 },
  dateBig: { fontFamily: ui.bodyBold, fontSize: 15, color: colors.ink2 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 22, borderRadius: 30, backgroundColor: colors.cherry },
  heroName: { fontFamily: ui.display, fontSize: 36, lineHeight: 38, color: '#FFFFFF', letterSpacing: -0.6 },
  heroNum: { fontFamily: ui.display, fontSize: 140, lineHeight: 120, color: colors.butter, letterSpacing: -6 },
  heroUnit: { fontFamily: ui.heading, fontSize: 28, color: '#FFFFFF' },
  heroDays: { fontFamily: ui.bodySemi, fontSize: 17, color: '#FFFFFF' },
  agePill: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.butter },
  agePillText: { fontFamily: ui.bodyHeavy, fontSize: 14, color: colors.ink },
  heroArt: { width: 116, height: 116, borderRadius: 58, borderWidth: 4, borderColor: '#FFFFFF', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1C9' },
  quick: { padding: 18, borderRadius: radius.xl, backgroundColor: colors.cream, gap: 10 },
  quickTitle: { fontFamily: ui.heading, fontSize: 21, color: colors.ink },
  quickInput: { minHeight: 56, fontFamily: ui.body, fontSize: 17, lineHeight: 24, color: colors.ink, padding: 0, textAlignVertical: 'top' },
  draft: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, paddingRight: 14, borderRadius: radius.lg, backgroundColor: colors.paper },
  draftTitle: { fontFamily: ui.bodyBold, fontSize: 16, color: colors.ink },
  empty: { paddingVertical: 18, paddingHorizontal: 16, borderRadius: radius.lg, backgroundColor: colors.paper },
});

