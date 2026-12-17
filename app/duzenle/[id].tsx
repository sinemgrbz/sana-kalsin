import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FAMILY_KINDS, FAMILY_LABELS, FamilyArt, STICKER_KINDS, STICKER_LABELS, StickerArt } from '@/art/Art';
import { DateField } from '@/components/ui/DateField';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Body, Button, IconButton, Label, Sheet, SheetActions, Small, SwitchRow, TextField, Touchable } from '@/components/ui/kit';
import { useKeys } from '@/components/ui/useKeys';
import { useStore } from '@/data/store';
import { ageAt, ageLabel, formatLong, todayIso } from '@/domain/dates';
import { isText, make, scaleElement } from '@/domain/elements';
import { createPage, nextY, TYPE_LABELS } from '@/domain/pages';
import type { Page, PageElement, TemplateKey } from '@/domain/types';
import { useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { paperShadow } from '@/page/PageThumb';
import { takeHandOff } from '@/services/handoff';
import { samplePages } from '@/data/seed';
import { pickPhoto } from '@/services/photos';
import { pageFontOptions, ui } from '@/theme/fonts';
import { colors, inkColors, PAGE_H, PAGE_W, pageColors, radius } from '@/theme/tokens';

type Panel = 'add' | 'stickers' | 'draw' | 'bg';
type Snapshot = Pick<Page, 'els' | 'bg' | 'texture'>;

const TOOLS: { key: Panel; label: string; icon: IconName; hint: string }[] = [
  { key: 'add', label: 'Ekle', icon: 'plus', hint: 'Sayfana ne koymak istersin? Birine dokun, sayfaya eklensin.' },
  { key: 'stickers', label: 'Süsler', icon: 'heart', hint: 'Bir çizime dokun, sayfaya eklensin. Sonra sürükleyip yerleştir.' },
  { key: 'draw', label: 'Kalem', icon: 'pen', hint: 'Bir renk seç ve sayfanın üzerine doğrudan çiz.' },
  { key: 'bg', label: 'Sayfa', icon: 'paper', hint: 'Kâğıdın rengi, dokusu ve sayfanın tarihi.' },
];

/** Seçili öğenin kullanıcıya görünen adı. */
function elementName(el: PageElement): string {
  if (el.t === 'scene') return el.src ? 'Fotoğraf' : 'Çizim';
  if (el.t === 'sticker') return 'Süs';
  if (el.t === 'draw') return 'Kalem çizgisi';
  if (el.t === 'num') return 'Yaş rakamı';
  if (el.bind) return 'Tarih';
  return el.t === 'hand' ? 'El yazısı' : 'Yazı';
}

export default function Editor() {
  const params = useLocalSearchParams<{ id: string; sablon?: string; tarih?: string; ornek?: string }>();
  const router = useRouter();
  const L = useLayout(false);
  const insets = useSafeAreaInsets();
  const store = useStore();
  const birth = store.data.profile.birthDate;
  const today = todayIso();

  const initial = useMemo<Page>(() => {
    const existing = params.id !== 'yeni' ? store.page(String(params.id)) : undefined;
    if (existing) return JSON.parse(JSON.stringify(existing)) as Page;
    const date = params.tarih && params.tarih <= today ? String(params.tarih) : today;
    const base = createPage((params.sablon as TemplateKey) || 'blank', date);
    // Örnek bir sayfadan başlanıyorsa onun tasarımını kopyala.
    const sample = params.ornek ? samplePages.find((p) => p.id === params.ornek) : undefined;
    const fresh: Page = sample ? { ...base, type: sample.type, bg: sample.bg, els: JSON.parse(JSON.stringify(sample.els)) } : base;
    const extra = takeHandOff();
    return extra.length ? { ...fresh, type: 'photo', els: [...fresh.els, ...extra] } : fresh;
    // Sayfa yalnızca açılışta yüklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const isNew = !store.page(initial.id);

  const [page, setPage] = useState<Page>(initial);
  const [selId, setSelId] = useState('');
  const [panel, setPanel] = useState<Panel>('add');
  const [drawColor, setDrawColor] = useState<string>(colors.cherry);
  const [past, setPast] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);
  const [dirty, setDirty] = useState(false);
  const [sheet, setSheet] = useState<'' | 'save' | 'leave'>('');
  const [title, setTitle] = useState(initial.title);
  /** Az önce eklenen yazının kutusu kendiliğinden açılsın diye. */
  const [justAdded, setJustAdded] = useState('');
  const drawMode = panel === 'draw';
  const pageRef = useRef(page);
  pageRef.current = page;

  const snap = (p: Page): Snapshot => ({ els: p.els, bg: p.bg, texture: p.texture });
  /** Geri alınabilir değişiklik. */
  const commit = useCallback((fn: (p: Page) => Page) => {
    setPast((h) => [...h.slice(-49), snap(pageRef.current)]);
    setFuture([]);
    setPage((p) => fn(p));
    setDirty(true);
  }, []);
  const undo = () => {
    const prev = past[past.length - 1];
    if (!prev) return;
    setFuture((f) => [snap(page), ...f]);
    setPast((h) => h.slice(0, -1));
    setPage({ ...page, ...prev });
    setSelId('');
  };
  const redo = () => {
    const nxt = future[0];
    if (!nxt) return;
    setPast((h) => [...h, snap(page)]);
    setFuture((f) => f.slice(1));
    setPage({ ...page, ...nxt });
  };

  const sel = page.els.find((e) => e.id === selId);
  const update = (id: string, fn: (e: PageElement) => PageElement) => commit((p) => ({ ...p, els: p.els.map((e) => (e.id === id ? fn(e) : e)) }));
  const add = (el: PageElement) => {
    commit((p) => ({ ...p, els: [...p.els, el] }));
    setSelId(el.id);
    setJustAdded(el.id);
  };
  /** Sayfada kullanıcının eklediği bir şey yoksa (yalnızca otomatik tarih satırı varsa) sayfa boştur. */
  const isEmpty = page.els.every((e) => isText(e) && !!e.bind);
  const remove = (id: string) => {
    commit((p) => ({ ...p, els: p.els.filter((e) => e.id !== id) }));
    setSelId('');
  };

  // Sürükleme: başında bir kez geçmişe yaz, hareket boyunca yalnızca konumu güncelle.
  const onDragStart = useCallback(() => {
    setPast((h) => [...h.slice(-49), snap(pageRef.current)]);
    setFuture([]);
    setDirty(true);
  }, []);
  const onMove = useCallback((id: string, x: number, y: number) => {
    setPage((p) => ({ ...p, els: p.els.map((e) => (e.id === id ? { ...e, x, y } : e)) }));
  }, []);
  const onResize = useCallback((id: string, f: number) => {
    setPage((p) => ({ ...p, els: p.els.map((e) => (e.id === id ? scaleElement(e, f) : e)) }));
  }, []);
  const onStroke = useCallback(
    (d: string) => commit((p) => ({ ...p, els: [...p.els, { id: 'w' + Date.now().toString(36), t: 'draw', x: 0, y: 0, w: PAGE_W, d, color: drawColor, sw: 5 }] })),
    [commit, drawColor],
  );

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const finish = (status: 'saved' | 'draft') => {
    const out: Page = { ...page, title: title.trim(), status: page.status === 'saved' && status === 'draft' ? 'saved' : status, sample: false };
    store.savePage(out);
    setSheet('');
    store.flash(status === 'saved' ? 'Deftere kaydedildi' : 'Taslak olarak saklandı');
    if (status === 'saved') router.replace(`/sayfa/${out.id}`);
    else leave();
  };
  const cancel = () => (dirty ? setSheet('leave') : leave());

  useKeys({
    'mod+z': undo,
    'mod+shift+z': redo,
    'mod+y': redo,
    'mod+s': () => setSheet('save'),
    delete: () => sel && remove(sel.id),
    backspace: () => sel && remove(sel.id),
    escape: () => (selId ? setSelId('') : cancel()),
  });

  const addPhoto = async () => {
    const ph = await pickPhoto();
    if (ph) add(make.photo(ph.uri, ph.aspect, Math.min(nextY(page), 300)));
  };

  /* ---------- Paneller ---------- */

  const tile = (label: string, icon: IconName, onPress: () => void) => (
    <Touchable key={label} accessibilityRole="button" onPress={onPress} hoverStyle={{ backgroundColor: colors.paper }} style={styles.tile}>
      <Icon name={icon} size={22} color={colors.ink} />
      <Text style={styles.tileText}>{label}</Text>
    </Touchable>
  );

  const y = Math.min(nextY(page), 440);
  const addItems: [string, string, IconName, () => void][] = [
    ['Fotoğraf', 'Bilgisayarından ya da telefonundan bir fotoğraf seç', 'photo', addPhoto],
    ['Yazı', 'Bugün neler oldu? Birkaç cümle yaz', 'text', () => add(make.body(y))],
    ['Başlık', 'Sayfanın üstüne büyük bir başlık', 'text', () => add(make.title(y))],
    ['El yazısı not', 'Kenara kırmızı, küçük bir not', 'hand', () => add(make.hand(y))],
    ['Yaş rakamı', 'Kaç aylık olduğu, kocaman bir rakamla', 'number', () => add(make.num(Math.min(y, 300)))],
    ['Tarih', 'Tarih ve yaş kendiliğinden yazılır', 'calendar', () => add(make.date(y))],
    ['Fotoğraftan çizim', 'Bir fotoğrafı çizime çevir (deneme)', 'sparkle', () => router.push('/donustur')],
  ];
  const addPanel = L.isCompact
    ? addItems.map(([label, , icon, fn]) => tile(label, icon, fn))
    : addItems.map(([label, desc, icon, fn], i) => (
        <Touchable key={label} accessibilityRole="button" accessibilityLabel={`${label}: ${desc}`} onPress={fn} hoverStyle={{ backgroundColor: colors.cream }} style={[styles.addRow, i < 2 ? { backgroundColor: colors.paper } : null]}>
          <View style={styles.addIcon}>
            <Icon name={icon} size={22} color={colors.cherry} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={styles.addLabel}>{label}</Text>
            <Text style={styles.addDesc}>{desc}</Text>
          </View>
          <Icon name="plus" size={18} color={colors.ink2} />
        </Touchable>
      ));

  const artPanel = (
    <View style={{ gap: 10 }}>
      <Small>Küçük çizimler</Small>
      <View style={styles.wrapRow}>
        {STICKER_KINDS.map((k) => (
          <Touchable key={k} accessibilityRole="button" accessibilityLabel={`${STICKER_LABELS[k]} ekle`} onPress={() => add(make.sticker(k, Math.min(y, 420)))} hoverStyle={{ backgroundColor: colors.paper }} style={styles.artTile}>
            <StickerArt kind={k} width={46} height={38} />
          </Touchable>
        ))}
      </View>
      <Small style={{ marginTop: 6 }}>Aile çizimleri · hazır kütüphane</Small>
      <View style={styles.wrapRow}>
        {FAMILY_KINDS.map((k) => (
          <Touchable key={k} accessibilityRole="button" accessibilityLabel={`${FAMILY_LABELS[k]} ekle`} onPress={() => add(make.art(k, Math.min(y, 290)))} hoverStyle={{ backgroundColor: colors.paper }} style={[styles.artTile, { width: 76 }]}>
            <FamilyArt kind={k} width={64} height={52} bare />
          </Touchable>
        ))}
      </View>
    </View>
  );

  const drawPanel = (
    <View style={{ gap: 12 }}>
      <Body style={{ fontSize: 14 }}>{L.isCompact ? 'Sayfanın üzerine parmağınla çiz.' : 'Sayfanın üzerine fare ya da kalemle çiz.'}</Body>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        {inkColors.map((c) => (
          <Pressable key={c} accessibilityRole="radio" accessibilityLabel="Kalem rengi" accessibilityState={{ checked: drawColor === c }} onPress={() => setDrawColor(c)} style={[styles.swatch, { backgroundColor: c, borderColor: drawColor === c ? colors.ink : 'rgba(37,34,31,0.15)' }]} />
        ))}
        <View style={{ flex: 1 }} />
        <Button label="Bitti" size="sm" onPress={() => setPanel('add')} />
      </View>
    </View>
  );

  const bgPanel = (
    <View style={{ gap: 10 }}>
      <Label>Sayfa rengi</Label>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {pageColors.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityLabel={`Sayfa rengi ${c}`}
            accessibilityState={{ checked: page.bg === c }}
            onPress={() => commit((p) => ({ ...p, bg: c }))}
            style={[styles.swatch, { backgroundColor: c, borderColor: page.bg === c ? colors.ink : 'rgba(37,34,31,0.15)' }]}
          />
        ))}
      </View>
      <SwitchRow label="Noktalı kâğıt" value={page.texture === 'dots'} onChange={(v) => commit((p) => ({ ...p, texture: v ? 'dots' : undefined }))} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
        <Label>Sayfanın tarihi</Label>
        <DateField
          label="Sayfanın tarihi"
          value={page.date}
          max={today}
          onChange={(d) => {
            setPage((p) => ({ ...p, date: d }));
            setDirty(true);
          }}
        />
      </View>
    </View>
  );

  const selectionPanel = sel ? (
    <View style={{ gap: 10 }}>
      <View style={styles.selHint}>
        <Icon name="select" size={18} color={colors.ink2} />
        <Text style={styles.selHintText}>
          {sel.t === 'draw'
            ? 'Bu çizgiyi sürükleyerek taşıyabilir ya da silebilirsin.'
            : `Sayfada sürükleyerek taşı. Sağ alt köşedeki yuvarlakla büyüt ya da küçült.${isText(sel) && !sel.bind ? ' Yazıyı aşağıdaki kutuda değiştir.' : ''}`}
        </Text>
      </View>
      {isText(sel) && !sel.bind ? (
        <>
          <Label>Yazı</Label>
          <TextInput
            key={sel.id}
            accessibilityLabel="Yazı"
            value={sel.text}
            multiline
            autoFocus={justAdded === sel.id}
            selectTextOnFocus={justAdded === sel.id}
            onChangeText={(text) => setPage((p) => ({ ...p, els: p.els.map((e) => (e.id === sel.id && isText(e) ? { ...e, text } : e)) }))}
            onFocus={onDragStart}
            style={styles.input}
          />
        </>
      ) : null}
      {isText(sel) && sel.bind ? <Small>Bu yazı sayfanın tarihinden kendiliğinden hesaplanır. Tarihi değiştirmek için “Sayfa” sekmesine bak.</Small> : null}
      {isText(sel) ? <Label style={{ marginTop: 4 }}>Yazı tipi ve renk</Label> : null}
      {isText(sel) ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
          {pageFontOptions.map((f) => (
            <Touchable
              key={f.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: sel.font === f.key }}
              onPress={() => update(sel.id, (e) => (isText(e) ? { ...e, font: f.key, weight: f.weight } : e))}
              style={[styles.fontChip, sel.font === f.key ? { backgroundColor: colors.ink } : null]}
            >
              <Text style={{ fontFamily: ui.bodySemi, fontSize: 14, color: sel.font === f.key ? colors.warmWhite : colors.ink }}>{f.label}</Text>
            </Touchable>
          ))}
          <View style={{ width: 6 }} />
          {inkColors.map((c) => (
            <Pressable key={c} accessibilityRole="radio" accessibilityLabel="Yazı rengi" accessibilityState={{ checked: sel.color === c }} onPress={() => update(sel.id, (e) => (isText(e) ? { ...e, color: c } : e))} style={[styles.swatch, { width: 32, height: 32, backgroundColor: c, borderColor: sel.color === c ? colors.ink : 'transparent' }]} />
          ))}
        </ScrollView>
      ) : null}
      <Label style={{ marginTop: 4 }}>Düzenle</Label>
      <View style={styles.selTools}>
        {(
          [
            ['minus', 'Küçült', () => update(sel.id, (e) => scaleElement(e, 0.9))],
            ['plus', 'Büyüt', () => update(sel.id, (e) => scaleElement(e, 1.1))],
            ['rotate', 'Döndür', () => update(sel.id, (e) => ({ ...e, r: ((e.r ?? 0) + 5) % 360 }))],
            ['front', 'Öne al', () => commit((p) => ({ ...p, els: [...p.els.filter((e) => e.id !== sel.id), sel] }))],
            ['copy', 'Çoğalt', () => add({ ...sel, id: 'e' + Date.now().toString(36), x: sel.x + 14, y: sel.y + 14 })],
            ['trash', 'Sil', () => remove(sel.id)],
          ] as [IconName, string, () => void][]
        ).map(([icon, label, fn]) => (
          <Touchable key={label} accessibilityRole="button" onPress={fn} hoverStyle={{ backgroundColor: colors.paper }} style={styles.selTool}>
            <Icon name={icon} size={21} color={label === 'Sil' ? colors.cherry : colors.ink} />
            <Text style={[styles.tileText, label === 'Sil' ? { color: colors.cherry } : null]}>{label}</Text>
          </Touchable>
        ))}
      </View>
      <Button label="Tamam" icon="check" kind="secondary" size="sm" onPress={() => setSelId('')} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
    </View>
  ) : null;

  const panelBody = sel && !drawMode ? selectionPanel : panel === 'add' ? (L.isCompact ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>{addPanel}</ScrollView> : <View style={{ gap: 6 }}>{addPanel}</View>) : panel === 'stickers' ? artPanel : panel === 'draw' ? drawPanel : bgPanel;
  const showSel = !!sel && !drawMode;
  const panelHint = showSel ? '' : TOOLS.find((t) => t.key === panel)?.hint ?? '';

  /** Boş sayfada, ne yapılacağını anlatan karşılama kutusu. */
  const emptyCard =
    isEmpty && !drawMode ? (
      <View pointerEvents="box-none" style={styles.emptyWrap}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Sayfan hazır, hadi dolduralım</Text>
          <Text style={styles.emptyText}>
            {L.isCompact ? 'Aşağıdan' : 'Sağdaki panelden'} bir fotoğraf, yazı ya da süs ekle. Eklediğin her şeyi sayfada sürükleyerek yerleştirebilirsin.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Button label="Fotoğraf ekle" icon="photo" size="sm" onPress={addPhoto} />
            <Button label="Yazı ekle" icon="text" size="sm" kind="secondary" onPress={() => add(make.body(y))} />
          </View>
        </View>
      </View>
    ) : null;

  /* ---------- Yerleşim ---------- */

  const topBar = (
    <View style={[styles.top, { paddingTop: insets.top }]}>
      <Touchable accessibilityRole="button" onPress={cancel} style={{ paddingHorizontal: 10, height: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: ui.bodySemi, fontSize: 15, color: colors.ink }}>Vazgeç</Text>
      </Touchable>
      <IconButton icon="undo" label="Geri al" onPress={undo} disabled={!past.length} size={40} />
      <IconButton icon="redo" label="Yinele" onPress={redo} disabled={!future.length} size={40} />
      <View style={{ flex: 1, alignItems: 'center', minWidth: 0 }}>
        <Text numberOfLines={1} style={{ fontFamily: ui.bodyBold, fontSize: L.isCompact ? 12 : 14, color: colors.ink2 }}>
          {formatLong(page.date)}
          {L.isCompact ? '' : ` · ${isNew ? 'yeni sayfa' : page.status === 'draft' ? 'taslak' : TYPE_LABELS[page.type]}`}
        </Text>
      </View>
      <Button label={L.isCompact ? 'Kaydet' : 'Bitti, kaydet'} icon="check" size="sm" onPress={() => setSheet('save')} />
    </View>
  );

  const toolButtons = TOOLS.map((t) => {
    const on = panel === t.key && !showSel;
    return (
      <Touchable
        key={t.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        onPress={() => {
          setSelId('');
          setPanel(t.key);
        }}
        hoverStyle={{ backgroundColor: 'rgba(37,34,31,0.05)' }}
        style={[styles.tool, L.isCompact ? { flex: 1 } : { flex: 1, height: 58, borderRadius: radius.md }, on && !L.isCompact ? { backgroundColor: colors.surface, ...styles.tabOn } : null]}
      >
        <Icon name={t.icon} size={23} color={on ? colors.cherry : colors.ink} />
        <Text style={[styles.toolText, on ? { color: colors.cherry } : null]}>{t.label}</Text>
      </Touchable>
    );
  });

  const saveAge = ageAt(birth, page.date);
  const saveSubtitle = `${formatLong(page.date)}${saveAge ? ` · ${store.data.profile.childName} ${ageLabel(saveAge)}` : ''}`;

  const sheets = (
    <>
      <Sheet open={sheet === 'save'} onClose={() => setSheet('')} title="Anıyı kaydet" subtitle={saveSubtitle} width={440}>
        <View style={styles.saveRow}>
          <View style={styles.saveThumb}>
            <PageCanvas page={page} width={64} birth={birth} />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Bu anıya bir ad ver" value={title} onChangeText={setTitle} placeholder="Örneğin: İlk gülümsemen" hint="İstersen boş bırakabilirsin." onSubmitEditing={() => finish('saved')} />
          </View>
        </View>
        <SheetActions>
          <Button label="Deftere kaydet" icon="check" onPress={() => finish('saved')} />
          {page.status !== 'saved' || isNew ? <Button label="Sonra bitiririm, taslak kalsın" kind="secondary" onPress={() => finish('draft')} /> : null}
        </SheetActions>
      </Sheet>
      <Sheet open={sheet === 'leave'} onClose={() => setSheet('')} title="Çıkmadan önce" subtitle="Bu sayfada kaydedilmemiş değişiklikler var. Taslak olarak saklarsan sonra kaldığın yerden devam edersin.">
        <SheetActions>
          <Button label="Taslak olarak sakla" onPress={() => finish('draft')} />
          <Button label="Kaydetmeden çık" kind="ghost" onPress={leave} />
        </SheetActions>
      </Sheet>
    </>
  );

  if (L.isCompact) {
    const panelH = 128;
    const tabsH = 62 + insets.bottom;
    const availH = L.height - (56 + insets.top) - panelH - tabsH - 20;
    const pw = Math.floor(Math.min(L.width - 24, (availH * PAGE_W) / PAGE_H));
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {topBar}
        <View style={[styles.desk, { paddingVertical: 10 }]}>
          <View style={paperShadow}>
            <PageCanvas page={page} width={pw} birth={birth} editable selectedId={selId} onSelect={setSelId} onDragStart={onDragStart} onMove={onMove} onResize={onResize} drawMode={drawMode} drawColor={drawColor} drawWidth={5} onStroke={onStroke} />
            {emptyCard}
          </View>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 12 }} keyboardShouldPersistTaps="handled">
          {panelHint ? <Small style={{ marginBottom: 8 }}>{panelHint}</Small> : <Text style={[styles.panelTitle, { fontSize: 17, marginBottom: 6 }]}>Seçili: {sel ? elementName(sel) : ''}</Text>}
          {panelBody}
        </ScrollView>
        <View accessibilityRole="tablist" style={[styles.tabs, { height: tabsH, paddingBottom: insets.bottom }]}>
          {toolButtons}
        </View>
        {sheets}
      </View>
    );
  }

  const side = L.size === 'expanded' ? 380 : 320;
  const deskW = L.width - side;
  const deskH = L.height - 60 - insets.top;
  const pw = Math.floor(Math.min(deskW - 64, ((deskH - 56) * PAGE_W) / PAGE_H, 720));
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {topBar}
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={[styles.desk, { flex: 1 }]}>
          <View style={[paperShadow, { shadowRadius: 22, shadowOpacity: 0.18 }]}>
            <PageCanvas page={page} width={pw} birth={birth} editable selectedId={selId} onSelect={setSelId} onDragStart={onDragStart} onMove={onMove} onResize={onResize} drawMode={drawMode} drawColor={drawColor} drawWidth={5} onStroke={onStroke} />
            {emptyCard}
          </View>
        </View>
        <View style={[styles.side, { width: side }]}>
          <View accessibilityRole="tablist" style={styles.tabBar}>
            {toolButtons}
          </View>
          {showSel && sel ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 8, marginLeft: -8 }}>
              <IconButton icon="back" label="Eklemeye dön" size={36} onPress={() => setSelId('')} />
              <Text style={[styles.panelTitle, { marginBottom: 0 }]}>Seçili: {elementName(sel)}</Text>
            </View>
          ) : (
            <Text style={styles.panelHint}>{panelHint}</Text>
          )}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
            {panelBody}
          </ScrollView>
        </View>
      </View>
      {sheets}
    </View>
  );
}

const styles = StyleSheet.create({
  saveRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  saveThumb: { borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, marginTop: 2 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 8, minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.bg },
  desk: { backgroundColor: colors.desk, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg, paddingHorizontal: 8 },
  tool: { alignItems: 'center', justifyContent: 'center', gap: 3 },
  toolText: { fontFamily: ui.bodyBold, fontSize: 11, color: colors.ink },
  side: { paddingHorizontal: 20, paddingTop: 16, borderLeftWidth: 1, borderLeftColor: colors.line },
  tabBar: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.lg, backgroundColor: colors.paper },
  tabOn: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  panelTitle: { fontFamily: ui.heading, fontSize: 20, color: colors.ink, marginBottom: 12 },
  panelHint: { fontFamily: ui.bodySemi, fontSize: 14, lineHeight: 20, color: colors.ink2, marginTop: 14, marginBottom: 12 },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md },
  addIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  addLabel: { fontFamily: ui.bodyBold, fontSize: 15, color: colors.ink },
  addDesc: { fontFamily: ui.body, fontSize: 13, lineHeight: 17, color: colors.ink2 },
  selHint: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: radius.md, backgroundColor: colors.cream },
  selHintText: { flex: 1, fontFamily: ui.bodySemi, fontSize: 13, lineHeight: 18, color: colors.ink3 },
  emptyWrap: { position: 'absolute', left: 0, right: 0, top: '28%', alignItems: 'center', paddingHorizontal: 14 },
  emptyCard: { maxWidth: 320, padding: 18, borderRadius: radius.lg, backgroundColor: colors.cream, borderWidth: 1.5, borderColor: colors.butter, borderStyle: 'dashed', alignItems: 'center' },
  emptyTitle: { fontFamily: ui.heading, fontSize: 19, color: colors.ink, textAlign: 'center' },
  emptyText: { fontFamily: ui.body, fontSize: 14, lineHeight: 20, color: colors.ink2, textAlign: 'center', marginTop: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: { width: 88, height: 70, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 4 },
  tileText: { fontFamily: ui.bodyBold, fontSize: 11, lineHeight: 13, color: colors.ink, textAlign: 'center' },
  artTile: { width: 62, height: 54, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 38, height: 38, borderRadius: 19, borderWidth: 3 },
  input: { minHeight: 44, maxHeight: 120, borderWidth: 1.5, borderColor: colors.lineStrong, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontFamily: ui.body, fontSize: 15, color: colors.ink, backgroundColor: '#FFFFFF' },
  fontChip: { height: 34, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: colors.paper, justifyContent: 'center' },
  selTools: { flexDirection: 'row', flexWrap: 'wrap' },
  selTool: { width: 56, height: 58, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 3 },
});
