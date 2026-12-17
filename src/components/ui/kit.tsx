import { useState, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLayout } from '@/layout/useLayout';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';

/* ---------- Tipografi ---------- */

type TxtProps = TextProps & { style?: StyleProp<TextStyle>; color?: string };

export function Display({ style, color, ...p }: TxtProps) {
  return <Text accessibilityRole="header" {...p} style={[t.display, color ? { color } : null, style]} />;
}
/** Ekran başlığı: her ana ekranda aynı boy ve ağırlık. */
export function PageTitle({ style, color, ...p }: TxtProps) {
  const L = useLayout();
  return <Text accessibilityRole="header" {...p} style={[t.title, L.isCompact ? t.titleCompact : null, color ? { color } : null, style]} />;
}
export function H1({ style, color, ...p }: TxtProps) {
  return <Text accessibilityRole="header" {...p} style={[t.h1, color ? { color } : null, style]} />;
}
export function H2({ style, color, ...p }: TxtProps) {
  return <Text accessibilityRole="header" {...p} style={[t.h2, color ? { color } : null, style]} />;
}
export function Body({ style, color, ...p }: TxtProps) {
  return <Text {...p} style={[t.body, color ? { color } : null, style]} />;
}
export function Small({ style, color, ...p }: TxtProps) {
  return <Text {...p} style={[t.small, color ? { color } : null, style]} />;
}
export function Label({ style, color, ...p }: TxtProps) {
  return <Text {...p} style={[t.label, color ? { color } : null, style]} />;
}

const t = StyleSheet.create({
  display: { fontFamily: ui.heading, fontSize: 36, lineHeight: 44, color: colors.ink, letterSpacing: -0.6 },
  title: { fontFamily: ui.heading, fontSize: 34, lineHeight: 42, color: colors.ink, letterSpacing: -0.6 },
  titleCompact: { fontSize: 28, lineHeight: 36, letterSpacing: -0.4 },
  h1: { fontFamily: ui.heading, fontSize: 26, lineHeight: 32, color: colors.ink, letterSpacing: -0.3 },
  h2: { fontFamily: ui.heading, fontSize: 19, lineHeight: 25, color: colors.ink, letterSpacing: -0.1 },
  body: { fontFamily: ui.body, fontSize: 15, lineHeight: 23, color: colors.ink },
  small: { fontFamily: ui.body, fontSize: 13, lineHeight: 19, color: colors.ink2 },
  label: { fontFamily: ui.bodyBold, fontSize: 13, lineHeight: 18, color: colors.ink },
});

/* ---------- Basılabilir yüzey (web'de hover) ---------- */

type PressState = { pressed: boolean; hovered?: boolean };

export function Touchable({
  style,
  hoverStyle,
  ...p
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; hoverStyle?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      {...p}
      style={(st) => {
        const s = st as unknown as PressState;
        return [style, s.hovered && hoverStyle ? hoverStyle : null, s.pressed ? { opacity: 0.85 } : null, p.disabled ? { opacity: 0.4 } : null];
      }}
    />
  );
}

/* ---------- Düğmeler ---------- */

type BtnProps = {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'butter';
  icon?: IconName;
  size?: 'md' | 'sm';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  grow?: boolean;
  accessibilityLabel?: string;
};

export function Button({ label, onPress, kind = 'primary', icon, size = 'md', disabled, style, grow, accessibilityLabel }: BtnProps) {
  const fg = kind === 'primary' ? colors.onCherry : kind === 'ghost' ? colors.cherry : colors.ink;
  const bg = kind === 'primary' ? colors.cherry : kind === 'secondary' ? colors.paper : kind === 'butter' ? colors.butter : 'transparent';
  const hover = kind === 'primary' ? { backgroundColor: '#C3173A' } : kind === 'ghost' ? { backgroundColor: 'rgba(217,29,61,0.06)' } : { backgroundColor: '#E6E1D7' };
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      disabled={disabled}
      hoverStyle={hover}
      style={[b.base, size === 'sm' ? b.sm : b.md, { backgroundColor: bg }, grow ? { flexGrow: 1, flexBasis: 0 } : null, style]}
    >
      {icon ? <Icon name={icon} size={size === 'sm' ? 18 : 20} color={fg} /> : null}
      <Text numberOfLines={1} style={[b.text, size === 'sm' ? { fontSize: 14 } : null, { color: fg }]}>
        {label}
      </Text>
    </Touchable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  tone = 'plain',
  size = 44,
  color,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  tone?: 'plain' | 'soft' | 'solid';
  size?: number;
  color?: string;
}) {
  const bg = tone === 'soft' ? colors.paper : tone === 'solid' ? colors.cherry : 'transparent';
  const fg = color ?? (tone === 'solid' ? colors.onCherry : colors.ink);
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hoverStyle={{ backgroundColor: tone === 'solid' ? '#C3173A' : 'rgba(37,34,31,0.06)' }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} color={fg} />
    </Touchable>
  );
}

const b = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.lg },
  md: { height: 50, paddingHorizontal: 20 },
  sm: { height: 40, paddingHorizontal: 14, borderRadius: radius.md },
  text: { fontFamily: ui.bodyBold, fontSize: 16 },
});

/* ---------- Seçim kontrolleri ---------- */

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  style,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[sg.wrap, style]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[sg.item, on ? sg.on : null]}
          >
            <Text style={[sg.text, on ? { fontFamily: ui.bodyBold } : null]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Touchable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            hoverStyle={on ? null : { backgroundColor: '#E6E1D7' }}
            style={[sg.chip, on ? { backgroundColor: colors.ink } : null]}
          >
            <Text style={[sg.chipText, on ? { color: colors.warmWhite } : null]}>{o.label}</Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const sg = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: 3, borderRadius: 16, backgroundColor: colors.paper },
  item: { flex: 1, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  on: {
    backgroundColor: colors.warmWhite,
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  text: { fontFamily: ui.bodySemi, fontSize: 14, color: colors.ink },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.paper, justifyContent: 'center' },
  chipText: { fontFamily: ui.bodySemi, fontSize: 14, color: colors.ink },
});

export function SwitchRow({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={rw.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={rw.label}>{label}</Text>
        {hint ? <Small>{hint}</Small> : null}
      </View>
      <View style={[rw.track, { backgroundColor: value ? colors.cherry : 'rgba(37,34,31,0.2)' }]}>
        <View style={[rw.knob, { left: value ? 20 : 2 }]} />
      </View>
    </Pressable>
  );
}

export function Row({ label, onPress, value, danger, icon }: { label: string; onPress?: () => void; value?: string; danger?: boolean; icon?: IconName }) {
  return (
    <Touchable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} hoverStyle={onPress ? { backgroundColor: 'rgba(37,34,31,0.04)' } : null} style={rw.row}>
      {icon ? <Icon name={icon} size={20} color={danger ? colors.cherry : colors.ink} /> : null}
      <Text style={[rw.label, { flex: 1 }, danger ? { color: colors.cherry } : null]}>{label}</Text>
      {value ? <Small>{value}</Small> : null}
    </Touchable>
  );
}

const rw = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: colors.line },
  label: { fontFamily: ui.bodySemi, fontSize: 16, color: colors.ink },
  track: { width: 44, height: 26, borderRadius: 13 },
  knob: { position: 'absolute', top: 2, width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' },
});

/* ---------- Ekran kabı ---------- */

/**
 * Kaydırılabilir ekran. İçerik geniş ekranda ortalanır ve en fazla `max` genişlikte kalır.
 * Kenar boşlukları boyut sınıfına göre ayarlanır.
 */
export function Screen({
  children,
  max = 1120,
  bottomPad,
  style,
  scroll = true,
}: {
  children: ReactNode;
  max?: number;
  bottomPad?: number;
  style?: StyleProp<ViewStyle>;
  scroll?: boolean;
}) {
  const L = useLayout();
  const insets = useSafeAreaInsets();
  const pad = bottomPad ?? (L.isCompact ? 120 : 56);
  const inner = (
    <View style={[{ width: '100%', maxWidth: max, alignSelf: 'center', paddingHorizontal: L.gutter, paddingTop: Math.max(insets.top, L.isCompact ? 12 : 32), paddingBottom: pad }, style]}>
      {children}
    </View>
  );
  if (!scroll) return <View style={{ flex: 1 }}>{inner}</View>;
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      {inner}
    </ScrollView>
  );
}

/* ---------- Alt sayfa / iletişim kutusu ---------- */

/** Telefonda alttan açılan sayfa, geniş ekranda ortada iletişim kutusu. */
type SheetProps = { open: boolean; onClose: () => void; title?: string; subtitle?: string; children: ReactNode; width?: number };

/**
 * Açılır pencere. Telefonda alttan kayar, geniş ekranda ortada açılır.
 * Her zaman: beyaz yüzey, kısa başlık, isteğe bağlı açıklama satırı ve
 * sağ üstte belirgin bir kapatma düğmesi. İçerik uzunsa kendi içinde kayar.
 */
export function Sheet({ open, onClose, title, subtitle, children, width = 460 }: SheetProps) {
  const L = useLayout();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType={L.isCompact ? 'slide' : 'fade'} onRequestClose={onClose}>
      <View style={[sh.backdrop, L.isCompact ? { justifyContent: 'flex-end' } : { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Pressable accessibilityLabel="Kapat" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View
          accessibilityViewIsModal
          style={[
            sh.box,
            L.isCompact
              ? { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 20 + insets.bottom, maxHeight: '92%' }
              : { width: Math.min(width, L.width - 48), borderRadius: 28, paddingBottom: 24, maxHeight: '86%' },
          ]}
        >
          {L.isCompact ? <View style={sh.grab} /> : null}
          <View style={sh.head}>
            <View style={{ flex: 1, gap: 4, paddingTop: 4 }}>
              {title ? (
                <Text accessibilityRole="header" style={sh.title}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? <Text style={sh.subtitle}>{subtitle}</Text> : null}
            </View>
            <IconButton icon="close" label="Kapat" onPress={onClose} size={36} tone="soft" />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={{ paddingBottom: 2 }}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Pencerenin altındaki düğmeler: ana eylem üstte ve tam genişlikte. */
export function SheetActions({ children, row }: { children: ReactNode; row?: boolean }) {
  return <View style={[{ marginTop: 22, gap: 10 }, row ? { flexDirection: 'row' } : null]}>{children}</View>;
}

/** Etiketli yazı alanı: yumuşak zemin, yazarken beyazlaşır ve ince bir vurgu alır. */
export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  autoFocus,
  onSubmitEditing,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  hint?: string;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={tf.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoFocus={autoFocus}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="done"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[tf.input, focused ? tf.inputOn : null]}
      />
      {hint ? <Text style={tf.hint}>{hint}</Text> : null}
    </View>
  );
}

const tf = StyleSheet.create({
  label: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink },
  input: {
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.paper,
    fontFamily: ui.bodySemi,
    fontSize: 16,
    color: colors.ink,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  inputOn: { backgroundColor: colors.surface, borderColor: 'rgba(217,29,61,0.4)', ...(Platform.OS === 'web' ? ({ boxShadow: '0 0 0 4px rgba(217,29,61,0.08)' } as object) : null) },
  hint: { fontFamily: ui.body, fontSize: 12.5, lineHeight: 18, color: colors.ink2 },
});

const sh = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim },
  box: { backgroundColor: colors.surface, paddingHorizontal: 22, paddingTop: 18, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 30, shadowOffset: { width: 0, height: 10 } },
  grab: { position: 'absolute', top: 8, alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(37,34,31,0.16)' },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  title: { fontFamily: ui.heading, fontSize: 20, lineHeight: 26, color: colors.ink, letterSpacing: -0.2 },
  subtitle: { fontFamily: ui.body, fontSize: 14, lineHeight: 20, color: colors.ink2 },
});

/* ---------- Bildirim ---------- */

export function Toast({ message }: { message: string }) {
  const L = useLayout();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole={Platform.OS === 'web' ? ('status' as never) : undefined}
      style={[
        to.box,
        L.isCompact ? { left: 16, right: 16, top: insets.top + 12 } : { right: 24, top: 24, width: 360 },
      ]}
    >
      <Text style={to.text}>{message}</Text>
    </View>
  );
}

const to = StyleSheet.create({
  box: { position: 'absolute', zIndex: 100, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.ink },
  text: { fontFamily: ui.bodySemi, fontSize: 14, lineHeight: 20, color: colors.warmWhite },
});

/* ---------- Bölüm başlığı ---------- */

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, minHeight: 32 }}>
      <H2>{title}</H2>
      {action ? (
        <Touchable accessibilityRole="button" onPress={onAction} style={{ paddingVertical: 6, paddingHorizontal: 4 }}>
          <Text style={{ fontFamily: ui.bodyBold, fontSize: 15, color: colors.cherry }}>{action}</Text>
        </Touchable>
      ) : null}
    </View>
  );
}
