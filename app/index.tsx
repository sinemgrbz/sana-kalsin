import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FamilyArt } from '@/art/Art';
import { MemoryCalendar } from '@/components/MemoryCalendar';
import { Icon } from '@/components/ui/Icon';
import { Button, Screen, Small, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, formatLong, formatShort, isMonthiversary, nextMonthiversary, todayIso, weekdayOf } from '@/domain/dates';
import { make } from '@/domain/elements';
import { createPage, sortByDate, TYPE_LABELS } from '@/domain/pages';
import { gridFor, useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { PageThumb } from '@/page/PageThumb';
import { handOff } from '@/services/handoff';
import { pickPhoto } from '@/services/photos';
import { ui } from '@/theme/fonts';
import { colors, PAGE_RATIO, radius } from '@/theme/tokens';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <View>
      <View style={styles.secHead}>
        <Text accessibilityRole="header" style={styles.secTitle}>
          {title}
        </Text>
        {action ? (
          <Touchable accessibilityRole="link" onPress={onAction} hoverStyle={{ backgroundColor: colors.paper }} style={styles.secAction}>
            <Text style={styles.secActionText}>{action}</Text>
            <Icon name="next" size={15} color={colors.ink2} />
          </Touchable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/**
 * Ana sayfa. Tek sütun, tek odak:
 *  1. Kim, kaç aylık (en önemli bilgi, kocaman).
 *  2. "Gün" kartı: hafta şeridi → seçili günün anıları → o güne hemen yaz / fotoğraf ekle.
 *  3. Yarım kalanlar, son anılar.
 */
export default function Home() {
  const router = useRouter();
  const L = useLayout();
  const store = useStore();
  const { profile } = store.data;
  const birth = profile.birthDate;
  const today = todayIso();
  const age = ageAt(birth, today);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);

  const todayCount = store.saved.filter((p) => p.date === today).length;
  const recent = sortByDate(store.saved).slice(0, 8);
  const next = nextMonthiversary(birth, today);
  const milestoneToday = isMonthiversary(birth, today);

  const contentW = Math.min(L.contentWidth, 880);
  const thumb = L.isCompact ? 132 : gridFor(contentW, 160, 20, 2, 4).item;

  const saveNote = () => {
    const t = text.trim();
    if (!t) return;
    const p = createPage('not', today);
    const main = p.els.find((e) => e.t === 'body' && !e.bind);
    if (main && main.t === 'body') main.text = t;
    store.savePage({ ...p, title: t.split(/[.!?\n]/)[0].slice(0, 40), status: 'saved' });
    setText('');
    store.flash('Not bugüne eklendi');
  };

  const addPhoto = async () => {
    const ph = await pickPhoto();
    if (!ph) return;
    const els = [make.photo(ph.uri, ph.aspect, 60)];
    const t = text.trim();
    if (t) els.push({ ...make.body(440), text: t });
    handOff(els);
    setText('');
    router.push(`/duzenle/yeni?sablon=blank&tarih=${today}`);
  };

  /* ---------- 1. Başlık ---------- */

  const hero = (
    <View>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <FamilyArt kind="kucak" width={56} height={56} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.greet}>{greeting()}</Text>
          <Text style={styles.date}>
            {weekdayOf(today)}, {formatLong(today)}
          </Text>
        </View>
      </View>
      <Text accessibilityRole="header" style={[styles.headline, L.isCompact ? { fontSize: 28, lineHeight: 36, letterSpacing: -0.4 } : null]}>
        {profile.childName} bugün{'\n'}
        <Text style={{ color: colors.cherry }}>{ageLabel(age)}</Text>
      </Text>
      {milestoneToday ? (
        <View style={[styles.chip, { backgroundColor: colors.cherry }]}>
          <Icon name="sparkle" size={15} color="#FFFFFF" />
          <Text style={[styles.chipText, { color: '#FFFFFF' }]}>Bugün {age?.months}. ay dönümü, mutlu ay dönümleri!</Text>
        </View>
      ) : next ? (
        <View style={styles.chip}>
          <Icon name="sparkle" size={15} color={colors.cherry} />
          <Text style={styles.chipText}>
            {next.months}. ay dönümüne {next.daysLeft} gün kaldı · {formatShort(next.date)}
          </Text>
        </View>
      ) : null}
    </View>
  );

  /* ---------- 2. Gün kartı ---------- */

  const dayCard = (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.dayTitle}>Bugün</Text>
          {todayCount ? <Small>Bugün {todayCount} anı ekledin</Small> : null}
        </View>
        <MemoryCalendar pages={store.saved} birth={birth} childName={profile.childName} />
      </View>

      <View style={[styles.composer, focused ? styles.composerOn : null]}>
        <TextInput
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel="Bugün neler oldu?"
          value={text}
          onChangeText={setText}
          placeholder={todayCount ? 'Bugüne bir not daha ekle…' : 'Bugün neler oldu? Bir cümle bile yeter…'}
          placeholderTextColor={colors.muted}
          multiline
          style={styles.input}
        />
        <View style={styles.composerBar}>
          <Touchable accessibilityRole="button" onPress={addPhoto} hoverStyle={{ backgroundColor: colors.paper }} style={styles.tool}>
            <Icon name="photo" size={19} color={colors.ink} />
            <Text style={styles.toolText}>Fotoğraf</Text>
          </Touchable>
          <Touchable accessibilityRole="button" onPress={() => router.push(`/yeni`)} hoverStyle={{ backgroundColor: colors.paper }} style={styles.tool}>
            <Icon name="paper" size={19} color={colors.ink} />
            <Text style={styles.toolText}>{L.isCompact ? 'Tasarım' : 'Hazır tasarımlar'}</Text>
          </Touchable>
          <View style={{ flex: 1 }} />
          <Button label="Kaydet" size="sm" onPress={saveNote} disabled={!text.trim()} />
        </View>
      </View>
    </View>
  );

  /* ---------- 3. Yarım kalanlar ve son anılar ---------- */

  const drafts = store.drafts.length ? (
    <Section title="Yarım kalanlar">
      <View style={{ gap: 8 }}>
        {store.drafts.slice(0, 3).map((d) => (
          <Touchable key={d.id} accessibilityRole="button" onPress={() => router.push(`/duzenle/${d.id}`)} hoverStyle={{ backgroundColor: colors.surface }} style={styles.draft}>
            <View style={styles.draftThumb}>
              <PageCanvas page={d} width={34} birth={birth} />
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.draftTitle}>
                {d.title || TYPE_LABELS[d.type]}
              </Text>
              <Small style={{ fontSize: 12 }}>{formatShort(d.date)} · taslak</Small>
            </View>
            <Text style={styles.draftGo}>Devam et</Text>
            <Icon name="next" size={16} color={colors.cherry} />
          </Touchable>
        ))}
      </View>
    </Section>
  ) : null;

  const recentSection = recent.length ? (
    <Section title="Son anılar" action="Tümünü gör" onAction={() => router.push('/defter')}>
      {L.isCompact ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -L.gutter }} contentContainerStyle={{ paddingHorizontal: L.gutter, gap: 14, paddingBottom: 6 }}>
          {recent.map((p) => (
            <PageThumb key={p.id} page={p} width={thumb} birth={birth} title={p.title || TYPE_LABELS[p.type]} sub={formatShort(p.date)} onPress={() => router.push(`/sayfa/${p.id}`)} />
          ))}
        </ScrollView>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {recent.map((p) => (
            <PageThumb key={p.id} page={p} width={thumb} birth={birth} title={p.title || TYPE_LABELS[p.type]} sub={formatShort(p.date)} onPress={() => router.push(`/sayfa/${p.id}`)} />
          ))}
        </View>
      )}
    </Section>
  ) : (
    <View style={styles.firstRun}>
      <View style={{ width: 90, height: Math.round(90 * PAGE_RATIO), borderRadius: 4, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }} />
      <Text style={styles.dayTitle}>Defterin seni bekliyor</Text>
      <Small style={{ textAlign: 'center' }}>Yukarıdan ilk notunu yaz ya da bir fotoğraf ekle.</Small>
    </View>
  );

  return (
    <Screen max={880 + L.gutter * 2}>
      {hero}
      <View style={{ marginTop: 24 }}>{dayCard}</View>
      <View style={{ marginTop: 40, gap: 40 }}>
        {drafts}
        {recentSection}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  greet: { fontFamily: ui.bodyBold, fontSize: 15, color: colors.ink },
  date: { fontFamily: ui.body, fontSize: 13, color: colors.ink2 },
  headline: { fontFamily: ui.heading, fontSize: 36, lineHeight: 44, color: colors.ink, letterSpacing: -0.6, marginTop: 20 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 14, paddingVertical: 7, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.cream },
  chipText: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink },

  card: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  dayTitle: { fontFamily: ui.heading, fontSize: 18, color: colors.ink },

  // Not kutusu: çerçevesiz, yumuşak zeminli bir alan. Yazarken beyazlaşır ve
  // ince bir vurgu alır; tarayıcının kendi kare odak çizgisi kapatılır.
  composer: { marginTop: 16, borderRadius: 18, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: colors.paper },
  composerOn: { backgroundColor: colors.surface, borderColor: 'rgba(217,29,61,0.35)', ...(Platform.OS === 'web' ? ({ boxShadow: '0 0 0 4px rgba(217,29,61,0.08)' } as object) : null) },
  input: { minHeight: 72, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, fontFamily: ui.body, fontSize: 15, lineHeight: 22, color: colors.ink, textAlignVertical: 'top', ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null) },
  composerBar: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingBottom: 8, paddingTop: 2 },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 10, borderRadius: 10 },
  toolText: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink },

  secHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  secTitle: { fontFamily: ui.heading, fontSize: 18, color: colors.ink },
  secAction: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 },
  secActionText: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink2 },

  draft: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingRight: 14, borderRadius: 14, backgroundColor: colors.paper },
  draftThumb: { borderRadius: 3, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  draftTitle: { fontFamily: ui.bodyBold, fontSize: 14, color: colors.ink },
  draftGo: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.cherry },

  firstRun: { alignItems: 'center', gap: 8, paddingVertical: 32 },
});
