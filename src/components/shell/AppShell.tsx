import { usePathname, useRouter } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Toast, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, todayIso } from '@/domain/dates';
import { BOTTOM_BAR_H, NAV_WIDTH, useLayout } from '@/layout/useLayout';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

type Tab = { href: '/' | '/defter' | '/kitaplar'; label: string; icon: IconName; match: (p: string) => boolean };

const TABS: Tab[] = [
  { href: '/', label: 'Ana sayfa', icon: 'home', match: (p) => p === '/' },
  { href: '/defter', label: 'Defter', icon: 'notebook', match: (p) => p.startsWith('/defter') || p.startsWith('/sayfa') },
  { href: '/kitaplar', label: 'Kitaplarım', icon: 'books', match: (p) => p.startsWith('/kitaplar') },
];

/** Tam ekran odak modları: menü gizlenir. */
const FOCUS = [/^\/duzenle/, /^\/onizleme/];
/** Telefonda alt menünün göründüğü ana ekranlar. */
const COMPACT_TABS = [/^\/$/, /^\/defter$/, /^\/kitaplar$/, /^\/ayarlar$/];

const HideCtx = createContext<(v: boolean) => void>(() => {});

/** Bir ekran geçici olarak menüyü gizleyebilir (ör. telefonda seçim çubuğu açıkken). */
export function useHideNav(hide: boolean) {
  const set = useContext(HideCtx);
  useEffect(() => {
    set(hide);
    return () => set(false);
  }, [hide, set]);
}

export function useNavVisible(): boolean {
  const path = usePathname();
  const L = useLayout();
  if (FOCUS.some((r) => r.test(path))) return false;
  if (L.isCompact) return COMPACT_TABS.some((r) => r.test(path));
  return true;
}

/**
 * Uygulama kabuğu. Aynı gezinme üç biçimde:
 * telefon → ortasında "Yeni anı" düğmesi olan alt menü, tablet → ikon rayı, masaüstü → yan menü.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const L = useLayout();
  const routeVisible = useNavVisible();
  const [hidden, setHidden] = useState(false);
  const { toast } = useStore();
  const visible = routeVisible && !hidden;

  // Ağaç yapısı her durumda aynı kalır; böylece menü açılıp kapanırken ekranlar yeniden kurulmaz.
  return (
    <HideCtx.Provider value={setHidden}>
      <View style={[styles.root, { flexDirection: 'row' }]}>
        {visible && L.size === 'expanded' ? <SideNav /> : null}
        {visible && L.size === 'medium' ? <Rail /> : null}
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        {visible && L.size === 'compact' ? <BottomBar /> : null}
        <Toast message={toast} />
      </View>
    </HideCtx.Provider>
  );
}

function useNav() {
  const router = useRouter();
  const path = usePathname();
  // Ana menü sekme gibi davranır: hedef yığında zaten varsa ona geri döner, yoksa
  // bulunduğu ekranın yerine açılır. (navigate, yığındaki eski bir ekrana dönmüyordu:
  // ör. Bugün → Ayarlar → Bugün, Ayarlar'da kalıyordu.)
  return {
    path,
    go: (href: string) => {
      if (href === path) return;
      if (href === '/yeni') router.push(href as never);
      else router.dismissTo(href as never);
    },
  };
}

/**
 * Telefonda alt menü. "Yeni anı" yüzen bir düğme değil, menünün tam ortasında
 * etiketli bir düğme: içeriğin üstüne binmez, ne işe yaradığı yazıyla belli,
 * başparmağın en kolay ulaştığı yerde durur.
 */
function BottomBar() {
  const insets = useSafeAreaInsets();
  const { path, go } = useNav();
  const tab = (t: { href: string; label: string; icon: IconName; on: boolean }) => (
    <Touchable key={t.href} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: t.on }} onPress={() => go(t.href)} style={styles.bottomTab}>
      <View style={[styles.pill, t.on ? { backgroundColor: colors.cream } : null]}>
        <Icon name={t.icon} size={22} color={t.on ? colors.cherry : colors.ink2} />
      </View>
      <Text numberOfLines={1} style={[styles.tabText, t.on ? { color: colors.cherry, fontFamily: ui.bodyBold } : null]}>
        {t.label}
      </Text>
    </Touchable>
  );
  const items = [...TABS.map((t) => ({ href: t.href as string, label: t.label, icon: t.icon, on: t.match(path) })), { href: '/ayarlar', label: 'Ayarlar', icon: 'settings' as IconName, on: path === '/ayarlar' }];
  return (
    <View accessibilityRole="tablist" style={[styles.bottom, { height: BOTTOM_BAR_H + insets.bottom, paddingBottom: insets.bottom }]}>
      {items.slice(0, 2).map(tab)}
      <Touchable accessibilityRole="button" accessibilityLabel="Yeni anı ekle" onPress={() => go('/yeni')} style={styles.bottomTab}>
        <View style={styles.newBtn}>
          <Icon name="plus" size={24} color="#FFFFFF" />
        </View>
        <Text style={[styles.tabText, { color: colors.cherry, fontFamily: ui.bodyBold }]}>Yeni anı</Text>
      </Touchable>
      {items.slice(2).map(tab)}
    </View>
  );
}

function Rail() {
  const { path, go } = useNav();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="navigation" style={[styles.rail, { width: NAV_WIDTH.medium, paddingTop: insets.top + 20 }]}>
      <Touchable accessibilityRole="button" accessibilityLabel="Yeni anı" onPress={() => go('/yeni')} hoverStyle={{ backgroundColor: '#C3173A' }} style={styles.railNew}>
        <Icon name="plus" size={26} color="#FFFFFF" />
      </Touchable>
      <View style={{ gap: 6, marginTop: 22 }}>
        {TABS.map((t) => {
          const on = t.match(path);
          return (
            <Touchable key={t.href} accessibilityRole="link" accessibilityState={{ selected: on }} onPress={() => go(t.href)} style={styles.railItem}>
              <View style={[styles.pill, on ? { backgroundColor: colors.cream } : null]}>
                <Icon name={t.icon} size={23} color={on ? colors.cherry : colors.ink2} />
              </View>
              <Text style={[styles.tabText, on ? { color: colors.cherry, fontFamily: ui.bodyBold } : null]}>{t.label}</Text>
            </Touchable>
          );
        })}
      </View>
      <View style={{ flex: 1 }} />
      <Touchable accessibilityRole="link" accessibilityLabel="Ayarlar" onPress={() => go('/ayarlar')} style={[styles.railItem, { marginBottom: 20 }]}>
        <View style={[styles.pill, path === '/ayarlar' ? { backgroundColor: colors.cream } : null]}>
          <Icon name="settings" size={22} color={path === '/ayarlar' ? colors.cherry : colors.ink2} />
        </View>
      </Touchable>
    </View>
  );
}

function SideNav() {
  const { path, go } = useNav();
  const { data } = useStore();
  const age = ageLabel(ageAt(data.profile.birthDate, todayIso()));
  const item = (label: string, icon: IconName, on: boolean, href: string) => (
    <Touchable
      key={href}
      accessibilityRole="link"
      accessibilityState={{ selected: on }}
      onPress={() => go(href)}
      hoverStyle={on ? null : { backgroundColor: 'rgba(37,34,31,0.05)' }}
      style={[styles.sideItem, on ? { backgroundColor: colors.cream } : null]}
    >
      <Icon name={icon} size={22} color={on ? colors.cherry : colors.ink2} />
      <Text style={[styles.sideText, on ? { color: colors.cherry, fontFamily: ui.bodyBold } : null]}>{label}</Text>
    </Touchable>
  );
  return (
    <View accessibilityRole="navigation" style={[styles.side, { width: NAV_WIDTH.expanded }]}>
      <Text style={styles.brand}>sana kalsın</Text>
      <View style={{ marginTop: 18, gap: 2 }}>
        <Text style={styles.childName}>{data.profile.childName}</Text>
        <Text style={styles.childAge}>{age}</Text>
      </View>
      <Touchable accessibilityRole="button" onPress={() => go('/yeni')} hoverStyle={{ backgroundColor: '#C3173A' }} style={styles.sideNew}>
        <Icon name="plus" size={20} color="#FFFFFF" />
        <Text style={{ fontFamily: ui.bodyBold, fontSize: 15, color: '#FFFFFF' }}>Yeni anı</Text>
      </Touchable>
      <View style={{ marginTop: 22, gap: 4 }}>{TABS.map((t) => item(t.label, t.icon, t.match(path), t.href))}</View>
      <View style={{ flex: 1 }} />
      {item('Ayarlar', 'settings', path === '/ayarlar', '/ayarlar')}
      <View style={styles.privacy}>
        <Icon name="lock" size={16} color={colors.ink2} />
        <Text style={styles.privacyText}>Defterin yalnızca bu cihazda. Hiçbir yere gönderilmiyor.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    paddingHorizontal: 6,
    zIndex: 6,
    backgroundColor: 'rgba(252,249,242,0.97)',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(10px)' } as object) : null),
  },
  bottomTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: ui.bodySemi, fontSize: 11, color: colors.ink2 },
  newBtn: {
    width: 52,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.cherry,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.cherry,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  rail: { alignItems: 'center', borderRightWidth: 1, borderRightColor: colors.line, backgroundColor: colors.bg },
  railNew: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.cherry, alignItems: 'center', justifyContent: 'center' },
  railItem: { width: 80, alignItems: 'center', gap: 3, paddingVertical: 6 },
  side: { paddingHorizontal: 18, paddingTop: 28, paddingBottom: 20, borderRightWidth: 1, borderRightColor: colors.line, backgroundColor: colors.bg },
  brand: { fontFamily: ui.heading, fontSize: 24, color: colors.cherry, letterSpacing: -0.4, paddingHorizontal: 8 },
  childName: { fontFamily: ui.heading, fontSize: 18, color: colors.ink, paddingHorizontal: 8 },
  childAge: { fontFamily: ui.bodySemi, fontSize: 13, color: colors.ink2, paddingHorizontal: 8 },
  sideNew: {
    marginTop: 20,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.cherry,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46, paddingHorizontal: 12, borderRadius: radius.md },
  sideText: { fontFamily: ui.bodySemi, fontSize: 15, color: colors.ink2 },
  privacy: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 14, marginTop: 8, borderTopWidth: 1, borderTopColor: colors.line },
  privacyText: { flex: 1, fontFamily: ui.body, fontSize: 12, lineHeight: 17, color: colors.ink2 },
});
