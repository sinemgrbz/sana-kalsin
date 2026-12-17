import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Button, IconButton, Sheet, Touchable } from '@/components/ui/kit';
import { addMonths, ageAt, ageLabel, formatLong, isMonthiversary, MONTHS, monthGrid, parse, todayIso, weekdayOf, WEEKDAYS_SHORT } from '@/domain/dates';
import { TYPE_LABELS } from '@/domain/pages';
import type { Page } from '@/domain/types';
import { PageCanvas } from '@/page/PageCanvas';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

/**
 * Anı takvimi. Ekranda yalnızca küçük bir "Takvim" düğmesi durur;
 * takvim ana sayfayı değiştirmez, doğrudan anılara götürür:
 * - tek anısı olan güne dokununca o anı açılır,
 * - birden çok anı varsa takvimin altında küçük resimleri çıkar,
 * - anısı olmayan güne dokununca o güne anı eklemek önerilir.
 */
export function MemoryCalendar({ pages, birth, childName }: { pages: Page[]; birth: string; childName: string }) {
  const router = useRouter();
  const today = todayIso();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(today.slice(0, 7) + '-01');
  const [picked, setPicked] = useState('');

  const byDay = useMemo(() => {
    const m = new Map<string, Page[]>();
    for (const p of pages) m.set(p.date, [...(m.get(p.date) ?? []), p]);
    return m;
  }, [pages]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href as never);
  };
  const openCal = () => {
    setMonth(today.slice(0, 7) + '-01');
    setPicked('');
    setOpen(true);
  };
  const tap = (iso: string) => {
    const list = byDay.get(iso) ?? [];
    if (list.length === 1) go(`/sayfa/${list[0].id}`);
    else setPicked(iso);
  };

  const mx = parse(month);
  const pickedPages = picked ? (byDay.get(picked) ?? []) : [];
  const pickedAge = picked ? ageAt(birth, picked) : null;

  return (
    <>
      <Touchable accessibilityRole="button" accessibilityLabel="Anı takvimini aç" onPress={openCal} hoverStyle={{ backgroundColor: colors.paper }} style={styles.chip}>
        <Icon name="calendar" size={16} color={colors.ink} />
        <Text style={styles.chipText}>Takvim</Text>
      </Touchable>

      <Sheet open={open} onClose={() => setOpen(false)} title="Anı takvimi" width={400}>
        <View style={styles.monthHead}>
          <IconButton icon="back" label="Önceki ay" size={34} onPress={() => setMonth(addMonths(month, -1))} disabled={month.slice(0, 7) <= birth.slice(0, 7)} />
          <Text style={styles.monthTitle}>
            {MONTHS[mx.m - 1]} {mx.y}
          </Text>
          <IconButton icon="next" label="Sonraki ay" size={34} onPress={() => setMonth(addMonths(month, 1))} disabled={month.slice(0, 7) >= today.slice(0, 7)} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAYS_SHORT.map((w) => (
            <Text key={w} style={styles.wdHead}>
              {w}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {monthGrid(month).map((iso, i) => {
            if (!iso) return <View key={`e${i}`} style={styles.cell} />;
            const n = byDay.get(iso)?.length ?? 0;
            const star = isMonthiversary(birth, iso);
            const disabled = iso > today || iso < birth;
            const isSel = iso === picked;
            return (
              <View key={iso} style={styles.cell}>
                <Touchable
                  accessibilityRole="button"
                  accessibilityLabel={`${formatLong(iso)}${n ? `, ${n} anı` : ', anı yok'}${star ? ', ay dönümü' : ''}`}
                  accessibilityState={{ selected: isSel, disabled }}
                  disabled={disabled}
                  onPress={() => tap(iso)}
                  hoverStyle={isSel ? null : { backgroundColor: n ? '#FBE3E7' : colors.paper }}
                  style={[styles.day, n ? styles.dayFilled : null, isSel ? { backgroundColor: colors.ink } : null, iso === today && !isSel ? { borderWidth: 1.5, borderColor: colors.ink } : null]}
                >
                  <Text style={[styles.dayNum, n ? { color: colors.cherry } : null, isSel ? { color: '#FFFFFF' } : null, disabled ? styles.off : null]}>{parse(iso).d}</Text>
                  {star ? <Icon name="sparkle" size={9} color={isSel ? colors.butter : colors.cherry} /> : null}
                </Touchable>
              </View>
            );
          })}
        </View>

        {picked ? (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>
              {formatLong(picked)}, {weekdayOf(picked)}
            </Text>
            {pickedAge ? <Text style={styles.panelSub}>{childName} o gün {ageLabel(pickedAge)}</Text> : null}
            {pickedPages.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 10 }}>
                {pickedPages.map((p) => (
                  <Touchable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.title || TYPE_LABELS[p.type]} anısını aç`} onPress={() => go(`/sayfa/${p.id}`)} style={{ width: 76, gap: 4 }}>
                    <View style={styles.thumb}>
                      <PageCanvas page={p} width={76} birth={birth} />
                    </View>
                    <Text numberOfLines={1} style={styles.thumbTitle}>
                      {p.title || TYPE_LABELS[p.type]}
                    </Text>
                  </Touchable>
                ))}
              </ScrollView>
            ) : (
              <Text style={[styles.panelSub, { marginTop: 8 }]}>Bu günden henüz bir anı yok.</Text>
            )}
            <Button label="Bu güne anı ekle" icon="plus" kind="secondary" size="sm" style={{ marginTop: 12, alignSelf: 'flex-start' }} onPress={() => go(`/duzenle/yeni?sablon=blank&tarih=${picked}`)} />
          </View>
        ) : (
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={styles.legendSwatch} />
              <Text style={styles.legendText}>Anı var, dokun aç</Text>
            </View>
            <View style={styles.legendItem}>
              <Icon name="sparkle" size={11} color={colors.cherry} />
              <Text style={styles.legendText}>Ay dönümü</Text>
            </View>
          </View>
        )}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFFFF' },
  chipText: { fontFamily: ui.bodyBold, fontSize: 13, color: colors.ink },

  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  monthTitle: { fontFamily: ui.heading, fontSize: 16, color: colors.ink },
  wdHead: { flex: 1, textAlign: 'center', fontFamily: ui.bodySemi, fontSize: 11, color: colors.muted, paddingVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 46, padding: 3 },
  day: { flex: 1, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', gap: 0 },
  dayFilled: { backgroundColor: '#FDEEF0' },
  dayNum: { fontFamily: ui.bodyBold, fontSize: 14, color: colors.ink },
  off: { color: 'rgba(37,34,31,0.22)' },

  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 14, height: 14, borderRadius: 4, backgroundColor: '#FDEEF0' },
  legendText: { fontFamily: ui.bodySemi, fontSize: 12, color: colors.ink2 },

  panel: { marginTop: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line },
  panelTitle: { fontFamily: ui.heading, fontSize: 15, color: colors.ink },
  panelSub: { fontFamily: ui.body, fontSize: 13, color: colors.ink2, marginTop: 2 },
  thumb: { borderRadius: 5, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  thumbTitle: { fontFamily: ui.bodyBold, fontSize: 11, color: colors.ink },
});
