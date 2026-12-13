import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddToBookSheet, NewBookSheet } from '@/book/BookSheets';
import { Icon } from '@/components/ui/Icon';
import { Body, Button, Chips, H1, IconButton, Screen, Segmented, Small, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { addMonths, ageAt, ageLabel, formatLong, formatShort, MONTHS, monthGrid, parse, todayIso, WEEKDAYS_SHORT } from '@/domain/dates';
import { groupPages, sortByDate, TYPE_LABELS, type Grouping } from '@/domain/pages';
import type { Page } from '@/domain/types';
import { gridFor, useLayout } from '@/layout/useLayout';
import { useHideNav } from '@/components/shell/AppShell';
import { PageCanvas } from '@/page/PageCanvas';
import { PageThumb, paperShadow } from '@/page/PageThumb';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

type View_ = 'gallery' | 'list' | 'calendar';

export default function Notebook() {
  const router = useRouter();
  const L = useLayout();
  const insets = useSafeAreaInsets();
  const store = useStore();
  const birth = store.data.profile.birthDate;
  const [view, setView] = useState<View_>('gallery');
  const [grouping, setGrouping] = useState<Grouping>('month');
  const [selMode, setSelMode] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const [sheet, setSheet] = useState<'' | 'book' | 'add'>('');
  const today = todayIso();
  const [calMonth, setCalMonth] = useState(today.slice(0, 7) + '-01');
  const [calDay, setCalDay] = useState(today);

  const pages = store.saved;
  useHideNav(selMode && L.isCompact);
  const groups = useMemo(() => groupPages(pages, grouping, birth), [pages, grouping, birth]);
  const { item: thumbW } = gridFor(L.contentWidth, L.isCompact ? 150 : 176, L.isCompact ? 14 : 22, 2, 6);

  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleGroup = (ids: string[]) =>
    setSel((s) => (ids.every((id) => s.includes(id)) ? s.filter((x) => !ids.includes(x)) : [...new Set([...s, ...ids])]));
  const openPage = (p: Page) => (selMode ? toggle(p.id) : router.push(`/sayfa/${p.id}`));
  const finish = () => {
    setSelMode(false);
    setSel([]);
  };
  const orderedSel = sortByDate(pages.filter((p) => sel.includes(p.id)), 'asc').map((p) => p.id);

  const gallery = groups.map((g) => {
    const ids = g.pages.map((p) => p.id);
    const allOn = ids.every((id) => sel.includes(id));
    return (
      <View key={g.key} style={{ marginTop: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          {g.num ? <Text style={styles.groupNum}>{g.num}</Text> : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.groupLabel}>{g.label}</Text>
            <Small>{g.sub}</Small>
          </View>
          {selMode ? (
            <Touchable accessibilityRole="button" onPress={() => toggleGroup(ids)} style={{ padding: 8 }}>
              <Text style={styles.link}>{allOn ? 'Seçimi kaldır' : grouping === 'day' ? 'Günü seç' : 'Tümünü seç'}</Text>
            </Touchable>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: L.isCompact ? 14 : 22, rowGap: 22 }}>
          {g.pages.map((p) => (
            <PageThumb
              key={p.id}
              page={p}
              width={thumbW}
              birth={birth}
              title={p.title || TYPE_LABELS[p.type]}
              sub={`${formatShort(p.date)} · ${TYPE_LABELS[p.type]}`}
              selectable={selMode}
              selected={sel.includes(p.id)}
              onPress={() => openPage(p)}
            />
          ))}
        </View>
      </View>
    );
  });

  const list = groups.map((g) => (
    <View key={g.key} style={{ marginTop: 24, maxWidth: 820 }}>
      <View style={styles.listHead}>
        <Text style={[styles.groupLabel, { fontSize: 20 }]}>{g.label}</Text>
        <Small>{g.sub}</Small>
      </View>
      {g.pages.map((p) => (
        <ListRow key={p.id} page={p} birth={birth} onPress={() => openPage(p)} selectable={selMode} selected={sel.includes(p.id)} />
      ))}
    </View>
  ));

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    pages.forEach((p) => m.set(p.date, (m.get(p.date) ?? 0) + 1));
    return m;
  }, [pages]);
  const dayPages = pages.filter((p) => p.date === calDay);
  const cm = parse(calMonth);
  const calendar = (
    <View style={[{ marginTop: 18 }, L.isWide ? { flexDirection: 'row', gap: 32, alignItems: 'flex-start' } : null]}>
      <View style={[styles.cal, L.isWide ? { width: 420 } : null]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="back" label="Önceki ay" onPress={() => setCalMonth(addMonths(calMonth, -1))} size={40} />
          <Text style={styles.groupLabel}>
            {MONTHS[cm.m - 1]} {cm.y}
          </Text>
          <IconButton icon="next" label="Sonraki ay" onPress={() => setCalMonth(addMonths(calMonth, 1))} size={40} />
        </View>
        <View style={styles.week}>
          {WEEKDAYS_SHORT.map((d) => (
            <Text key={d} style={styles.weekDay}>
              {d}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {monthGrid(calMonth).map((iso, i) => {
            if (!iso) return <View key={'b' + i} style={styles.cell} />;
            const n = counts.get(iso) ?? 0;
            const isSel = iso === calDay;
            const isToday = iso === today;
            return (
              <Pressable
                key={iso}
                accessibilityRole="button"
                accessibilityLabel={`${formatLong(iso)}${n ? `, ${n} sayfa` : ''}`}
                accessibilityState={{ selected: isSel }}
                onPress={() => setCalDay(iso)}
                style={[styles.cell, styles.day, isSel ? { backgroundColor: colors.cherry } : isToday ? { backgroundColor: colors.butter } : null]}
              >
                <Text style={[styles.dayText, isSel ? { color: '#FFFFFF' } : null]}>{parse(iso).d}</Text>
                <View style={[styles.dot, { backgroundColor: n ? (isSel ? '#FFFFFF' : colors.cherry) : 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ flex: 1, marginTop: L.isWide ? 0 : 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.groupLabel}>{formatLong(calDay)}</Text>
            <Small>{ageLabel(ageAt(birth, calDay))}</Small>
          </View>
          <Touchable accessibilityRole="button" onPress={() => router.push(`/duzenle/yeni?sablon=blank&tarih=${calDay}`)} style={{ padding: 8 }}>
            <Text style={styles.link}>+ Bu güne ekle</Text>
          </Touchable>
        </View>
        {dayPages.length ? (
          L.isWide ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 14 }}>
              {dayPages.map((p) => (
                <PageThumb key={p.id} page={p} width={176} birth={birth} title={p.title || TYPE_LABELS[p.type]} sub={TYPE_LABELS[p.type]} onPress={() => openPage(p)} />
              ))}
            </View>
          ) : (
            dayPages.map((p) => <ListRow key={p.id} page={p} birth={birth} onPress={() => openPage(p)} />)
          )
        ) : (
          <Body color={colors.ink2} style={{ marginTop: 10 }}>
            Bu günde sayfa yok.
          </Body>
        )}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen bottomPad={selMode ? 200 : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
          <Text style={[styles.link, { fontSize: 14 }]}>{pages.length} sayfa</Text>
          {view !== 'calendar' ? <Button label={selMode ? 'Bitti' : 'Seç'} kind="secondary" size="sm" icon={selMode ? undefined : 'select'} onPress={() => (selMode ? finish() : setSelMode(true))} /> : null}
        </View>
        <H1 style={{ fontSize: L.isCompact ? 44 : 52, lineHeight: L.isCompact ? 46 : 54, marginTop: 4 }}>Defter</H1>
        <View style={[{ marginTop: 16, gap: 12 }, L.isWide ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } : null]}>
          <Segmented
            label="Görünüm"
            value={view}
            onChange={(v) => {
              setView(v);
              if (v === 'calendar') finish();
            }}
            options={[
              { value: 'gallery', label: 'Galeri' },
              { value: 'list', label: 'Liste' },
              { value: 'calendar', label: 'Takvim' },
            ]}
            style={L.isWide ? { width: 360 } : null}
          />
          {view !== 'calendar' ? (
            <Chips
              label="Gruplama"
              value={grouping}
              onChange={setGrouping}
              options={[
                { value: 'day', label: 'Gün' },
                { value: 'month', label: 'Ay' },
                { value: 'year', label: 'Yıl' },
              ]}
            />
          ) : null}
        </View>
        {pages.length === 0 ? (
          <View style={{ marginTop: 30, padding: 20, borderRadius: radius.xl, backgroundColor: colors.paper, gap: 12, alignItems: 'flex-start' }}>
            <Body>Defterin henüz boş. İlk sayfayı oluştur.</Body>
            <Button label="Yeni anı" icon="plus" size="sm" onPress={() => router.push('/yeni')} />
          </View>
        ) : view === 'gallery' ? (
          gallery
        ) : view === 'list' ? (
          list
        ) : (
          calendar
        )}
      </Screen>

      {selMode ? (
        <View
          style={[
            styles.selBar,
            L.isCompact ? { left: 0, right: 0, bottom: 0, paddingBottom: 16 + insets.bottom, borderTopLeftRadius: 22, borderTopRightRadius: 22 } : { right: 32, bottom: 24, width: 520, borderRadius: 22 },
          ]}
        >
          <Text style={styles.selText}>{sel.length ? `${sel.length} sayfa seçildi` : 'Sayfalara ya da “Günü seç”e dokun'}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Touchable accessibilityRole="button" disabled={!sel.length} onPress={() => setSheet('add')} style={[styles.selBtn, { backgroundColor: 'rgba(252,249,242,0.14)' }]}>
              <Text style={styles.selBtnText}>Kitaba ekle</Text>
            </Touchable>
            <Touchable accessibilityRole="button" disabled={!sel.length} onPress={() => setSheet('book')} style={[styles.selBtn, { backgroundColor: colors.cherry }]}>
              <Text style={styles.selBtnText}>Kitap yap</Text>
            </Touchable>
          </View>
        </View>
      ) : null}
      <NewBookSheet open={sheet === 'book'} onClose={() => setSheet('')} pageIds={orderedSel} onDone={finish} />
      <AddToBookSheet open={sheet === 'add'} onClose={() => setSheet('')} pageIds={orderedSel} onDone={finish} />
    </View>
  );
}

function ListRow({ page, birth, onPress, selectable, selected }: { page: Page; birth: string; onPress: () => void; selectable?: boolean; selected?: boolean }) {
  return (
    <Touchable accessibilityRole="button" accessibilityState={selectable ? { selected } : undefined} onPress={onPress} hoverStyle={{ backgroundColor: 'rgba(37,34,31,0.03)' }} style={styles.row}>
      <View style={[paperShadow, { shadowOpacity: 0.08 }]}>
        <PageCanvas page={page} width={48} birth={birth} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontFamily: ui.bodyBold, fontSize: 16, color: colors.ink }} numberOfLines={1}>
          {page.title || TYPE_LABELS[page.type]}
        </Text>
        <Small>
          {formatLong(page.date)} · {TYPE_LABELS[page.type]}
        </Small>
      </View>
      {selectable ? (
        <View style={[styles.check, selected ? { backgroundColor: colors.cherry, borderColor: colors.cherry } : null]}>{selected ? <Icon name="check" size={14} color="#FFFFFF" /> : null}</View>
      ) : (
        <Small style={{ fontFamily: ui.bodyBold }}>{ageLabelShort(birth, page.date)}</Small>
      )}
    </Touchable>
  );
}

function ageLabelShort(birth: string, date: string) {
  const a = ageAt(birth, date);
  return a ? (a.months >= 1 ? `${a.months}. ay` : `${a.days}. gün`) : '';
}

const styles = StyleSheet.create({
  link: { fontFamily: ui.bodyHeavy, fontSize: 14, color: colors.cherry },
  groupNum: { fontFamily: ui.display, fontSize: 46, lineHeight: 44, color: colors.cherry, letterSpacing: -2 },
  groupLabel: { fontFamily: ui.heading, fontSize: 21, lineHeight: 25, color: colors.ink },
  listHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  cal: { padding: 14, borderRadius: radius.xl, backgroundColor: colors.cream },
  week: { flexDirection: 'row', marginTop: 6 },
  weekDay: { flex: 1, textAlign: 'center', fontFamily: ui.bodyBold, fontSize: 11, color: colors.ink2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  cell: { width: `${100 / 7}%`, height: 44, padding: 1 },
  day: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dayText: { fontFamily: ui.bodyBold, fontSize: 14, color: colors.ink },
  dot: { width: 5, height: 5, borderRadius: 3 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  selBar: { position: 'absolute', zIndex: 7, padding: 16, gap: 10, backgroundColor: colors.ink },
  selText: { fontFamily: ui.bodyBold, fontSize: 14, color: colors.warmWhite },
  selBtn: { flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  selBtnText: { fontFamily: ui.bodyHeavy, fontSize: 14, color: '#FFFFFF' },
});
