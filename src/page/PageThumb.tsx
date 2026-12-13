import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Touchable } from '@/components/ui/kit';
import type { Page } from '@/domain/types';
import { ui } from '@/theme/fonts';
import { colors, PAGE_RATIO } from '@/theme/tokens';
import { PageCanvas } from './PageCanvas';

/** Sayfanın kendisi: kâğıt gibi hafif gölgeli, çerçevesiz. Başlık altında. */
export const PageThumb = memo(function PageThumb({
  page,
  width,
  birth,
  onPress,
  title,
  sub,
  selected,
  selectable,
  flat,
  titleLines = 2,
}: {
  page: Page;
  width: number;
  birth: string;
  onPress?: () => void;
  title?: string;
  sub?: string;
  selected?: boolean;
  selectable?: boolean;
  flat?: boolean;
  titleLines?: number;
}) {
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={title || page.title || 'Sayfa'}
      accessibilityState={selectable ? { selected: !!selected } : undefined}
      onPress={onPress}
      hoverStyle={{ transform: [{ translateY: -2 }] }}
      style={{ width, gap: 8 }}
    >
      <View style={[flat ? null : paperShadow, { width, height: Math.round(width * PAGE_RATIO) }, selected ? styles.ring : null]}>
        <PageCanvas page={page} width={width} birth={birth} />
      </View>
      {selectable ? (
        <View style={[styles.check, selected ? { backgroundColor: colors.cherry, borderColor: colors.cherry } : null]}>
          {selected ? <Icon name="check" size={14} color="#FFFFFF" /> : null}
        </View>
      ) : null}
      {title !== undefined ? (
        <View style={{ gap: 1 }}>
          <Text numberOfLines={titleLines} style={styles.title}>
            {title}
          </Text>
          {sub ? (
            <Text numberOfLines={1} style={styles.sub}>
              {sub}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Touchable>
  );
});

export const paperShadow = {
  backgroundColor: '#FFFFFF',
  shadowColor: '#2B2724',
  shadowOpacity: 0.16,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 5 },
  elevation: 3,
  borderRadius: 2,
  overflow: 'hidden' as const,
};

const styles = StyleSheet.create({
  title: { fontFamily: ui.bodyBold, fontSize: 14, lineHeight: 18, color: colors.ink },
  sub: { fontFamily: ui.bodySemi, fontSize: 12, lineHeight: 16, color: colors.ink2 },
  ring: { outlineColor: colors.cherry, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as object,
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
