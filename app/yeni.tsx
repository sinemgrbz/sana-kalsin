import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Body, H2, IconButton, Screen, Small, Touchable, PageTitle } from '@/components/ui/kit';
import { samplePages } from '@/data/seed';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, formatLong, todayIso } from '@/domain/dates';
import { createPage, TEMPLATES } from '@/domain/pages';
import { gridFor, useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { paperShadow } from '@/page/PageThumb';
import { ui } from '@/theme/fonts';
import { colors, PAGE_RATIO, radius } from '@/theme/tokens';

export default function NewMemory() {
  const router = useRouter();
  const L = useLayout();
  const { data } = useStore();
  const today = todayIso();
  const birth = data.profile.birthDate;
  const cols = L.isCompact ? 1 : gridFor(L.contentWidth, 300, 16, 2, 3).cols;
  const sampleW = Math.min(gridFor(Math.min(L.contentWidth, 1120), L.isCompact ? 130 : 150, 16, 2, 6).item, 180);
  const cardW = L.isCompact ? L.contentWidth : Math.floor((Math.min(L.contentWidth, 1120) - 16 * (cols - 1)) / cols);

  const big = (label: string, hint: string, icon: IconName, onPress: () => void, primary?: boolean) => (
    <Touchable
      accessibilityRole="button"
      onPress={onPress}
      hoverStyle={{ backgroundColor: primary ? '#C3173A' : '#E6E1D7' }}
      style={[styles.big, { backgroundColor: primary ? colors.cherry : colors.paper }]}
    >
      <Icon name={icon} size={26} color={primary ? '#FFFFFF' : colors.ink} />
      <View style={{ gap: 2 }}>
        <Text style={[styles.bigLabel, { color: primary ? '#FFFFFF' : colors.ink }]}>{label}</Text>
        <Text style={[styles.bigHint, { color: primary ? 'rgba(255,255,255,0.85)' : colors.ink2 }]}>{hint}</Text>
      </View>
    </Touchable>
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: -10, minHeight: 44 }}>
        <IconButton icon="close" label="Kapat" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      <PageTitle style={{ marginTop: 4 }}>Yeni anı</PageTitle>
      <Body color={colors.ink2} style={{ marginTop: 6 }}>
        {formatLong(today)} · {data.profile.childName} {ageLabel(ageAt(birth, today))}
      </Body>

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, maxWidth: 760 }}>
        <View style={{ flex: 1 }}>{big('Boş sayfa', 'Sıfırdan yaz, çiz, yapıştır', 'plus', () => router.push('/duzenle/yeni?sablon=blank'), true)}</View>
        <View style={{ flex: 1 }}>{big('Fotoğraftan çizim', 'Örnek akış · izinle', 'sparkle', () => router.push('/donustur'))}</View>
      </View>

      <H2 style={{ marginTop: 30, marginBottom: 14 }}>Hazır sayfa tasarımları</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        {TEMPLATES.map((t) => {
          const page = createPage(t.key, today);
          const thumbW = L.isCompact ? 64 : 92;
          return (
            <Touchable
              key={t.key}
              accessibilityRole="button"
              accessibilityLabel={`${t.label}: ${t.desc}`}
              onPress={() => router.push(`/duzenle/yeni?sablon=${t.key}`)}
              hoverStyle={{ backgroundColor: '#E8E3D9' }}
              style={[styles.tpl, { width: cardW }]}
            >
              <View style={[paperShadow, { width: thumbW, height: Math.round(thumbW * PAGE_RATIO), shadowOpacity: 0.1 }]}>
                <PageCanvas page={page} width={thumbW} birth={birth} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.tplLabel}>{t.label}</Text>
                <Small style={{ fontSize: 14, lineHeight: 19 }}>{t.desc}</Small>
              </View>
              <Icon name="next" size={18} color={colors.ink2} />
            </Touchable>
          );
        })}
      </View>

      <H2 style={{ marginTop: 34 }}>Örnek sayfalardan başla</H2>
      <Small style={{ fontSize: 14, marginTop: 4, marginBottom: 14 }}>Beğendiğin bir sayfayı seç. Yazıları ve fotoğrafları kendinkilerle değiştir.</Small>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, maxWidth: 1120 }}>
        {samplePages.map((p) => (
          <Touchable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={`${p.title} tasarımıyla başla`}
            onPress={() => router.push(`/duzenle/yeni?ornek=${p.id}`)}
            hoverStyle={{ transform: [{ translateY: -2 }] }}
            style={{ width: sampleW, gap: 8 }}
          >
            <View style={[paperShadow, { width: sampleW, height: Math.round(sampleW * PAGE_RATIO), shadowOpacity: 0.1, borderRadius: 6, overflow: 'hidden' }]}>
              <PageCanvas page={{ ...p, date: today }} width={sampleW} birth={birth} />
            </View>
            <Text numberOfLines={1} style={styles.sampleLabel}>
              {p.title}
            </Text>
          </Touchable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { height: 124, borderRadius: radius.xl, padding: 16, justifyContent: 'space-between' },
  bigLabel: { fontFamily: ui.bodyHeavy, fontSize: 17 },
  bigHint: { fontFamily: ui.bodySemi, fontSize: 13 },
  tpl: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12, paddingRight: 16, borderRadius: radius.xl, backgroundColor: colors.paper },
  sampleLabel: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink },
  tplLabel: { fontFamily: ui.heading, fontSize: 19, lineHeight: 22, color: colors.ink },
});
