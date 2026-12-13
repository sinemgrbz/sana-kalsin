import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { bookHeight, bookShadow, COVER_COLORS, Cover } from '@/book/BookParts';
import { Icon } from '@/components/ui/Icon';
import { Body, Button, H1, IconButton, Label, Screen, Segmented, Sheet, Small, SwitchRow, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { formatShort } from '@/domain/dates';
import { FORMAT_LABELS, pagesOfBook, sortByDate, TYPE_LABELS } from '@/domain/pages';
import type { Book, BookFormat, CoverColor, CoverStyle } from '@/domain/types';
import { useLayout } from '@/layout/useLayout';
import { PageCanvas } from '@/page/PageCanvas';
import { PageThumb, paperShadow } from '@/page/PageThumb';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

export default function BookDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const L = useLayout();
  const store = useStore();
  const birth = store.data.profile.birthDate;
  const book = store.book(String(id));
  const [sheet, setSheet] = useState<'' | 'edit' | 'add' | 'delete'>('');

  if (!book) {
    return (
      <Screen>
        <Body>Bu kitap bulunamadı.</Body>
        <Button label="Kitaplarım" onPress={() => router.replace('/kitaplar')} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
      </Screen>
    );
  }

  const pages = pagesOfBook(book, store.data.pages);
  const coverW = L.isCompact ? 210 : 280;
  const move = (i: number, d: number) => {
    const ids = [...book.pageIds];
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    store.saveBook({ ...book, pageIds: ids });
  };
  const removePage = (pid: string) => store.saveBook({ ...book, pageIds: book.pageIds.filter((x) => x !== pid) });

  const head = (
    <View style={[{ gap: 18 }, L.isWide ? { flexDirection: 'row', gap: 40, alignItems: 'flex-end' } : { alignItems: 'center' }]}>
      <View style={[bookShadow, { width: coverW, height: bookHeight(book, coverW) }]}>
        <Cover book={book} width={coverW} />
      </View>
      <View style={[{ gap: 6 }, L.isWide ? { flex: 1, paddingBottom: 6 } : { alignItems: 'center', alignSelf: 'stretch' }]}>
        <H1 style={[{ fontSize: L.isCompact ? 30 : 40, lineHeight: L.isCompact ? 33 : 43 }, L.isCompact ? { textAlign: 'center' } : null]}>{book.title}</H1>
        <Small style={L.isCompact ? { textAlign: 'center' } : null}>
          {[book.sub, `${FORMAT_LABELS[book.format].label} · ${pages.length} sayfa`, book.numbers ? 'sayfa numaralı' : ''].filter(Boolean).join(' · ')}
        </Small>
        <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }, L.isCompact ? { alignSelf: 'stretch' } : null]}>
          <Button label="Ön izle" icon="zoom" grow={L.isCompact} onPress={() => router.push(`/onizleme/${book.id}`)} />
          <Button label="Sayfa ekle" icon="plus" kind="secondary" grow={L.isCompact} onPress={() => setSheet('add')} />
          <Button label="Kapak ve ayarlar" kind="secondary" grow={L.isCompact} onPress={() => setSheet('edit')} />
        </View>
      </View>
    </View>
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginLeft: -10, minHeight: 44, marginBottom: 8 }}>
        <Touchable accessibilityRole="button" onPress={() => router.navigate('/kitaplar')} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, padding: 8 }}>
          <Icon name="back" size={20} />
          <Text style={{ fontFamily: ui.bodySemi, fontSize: 16, color: colors.ink }}>Kitaplarım</Text>
        </Touchable>
        <IconButton icon="trash" label="Kitabı sil" onPress={() => setSheet('delete')} color={colors.cherry} />
      </View>
      {head}

      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 34, marginBottom: 12 }}>
        <Text style={{ fontFamily: ui.heading, fontSize: 22, color: colors.ink }}>İçindekiler</Text>
        <Small>Sıra kitaptaki sıradır</Small>
      </View>
      {pages.length === 0 ? (
        <Body color={colors.ink2}>Bu kitapta henüz sayfa yok.</Body>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: L.isCompact ? 12 : 18 }}>
          {pages.map((p, i) => (
            <View key={p.id} style={{ width: L.isCompact ? 100 : 132, gap: 6 }}>
              <PageThumb page={p} width={L.isCompact ? 100 : 132} birth={birth} title={`${i + 1}. ${p.title || TYPE_LABELS[p.type]}`} sub={formatShort(p.date)} titleLines={1} onPress={() => router.push(`/sayfa/${p.id}`)} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <IconButton icon="back" label="Öne taşı" size={32} onPress={() => move(i, -1)} disabled={i === 0} />
                <IconButton icon="close" label="Kitaptan çıkar" size={32} onPress={() => removePage(p.id)} />
                <IconButton icon="next" label="Sona taşı" size={32} onPress={() => move(i, 1)} disabled={i === pages.length - 1} />
              </View>
            </View>
          ))}
        </View>
      )}
      <Small style={{ marginTop: 18 }}>Kitap, defterdeki sayfaları değiştirmez. Aynı sayfa başka kitaplarda da kullanılabilir.</Small>

      <EditBookSheet open={sheet === 'edit'} book={book} onClose={() => setSheet('')} />
      <AddPagesSheet open={sheet === 'add'} book={book} onClose={() => setSheet('')} birth={birth} />
      <Sheet open={sheet === 'delete'} onClose={() => setSheet('')} title="Kitap silinsin mi?">
        <Body color={colors.ink3}>Yalnızca kitap silinir; sayfalar defterinde kalır.</Body>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Button label="Vazgeç" kind="secondary" grow onPress={() => setSheet('')} />
          <Button
            label="Kitabı sil"
            grow
            onPress={() => {
              store.deleteBook(book.id);
              setSheet('');
              store.flash('Kitap silindi');
              router.replace('/kitaplar');
            }}
          />
        </View>
      </Sheet>
    </Screen>
  );
}

function EditBookSheet({ open, book, onClose }: { open: boolean; book: Book; onClose: () => void }) {
  const store = useStore();
  const [b, setB] = useState(book);
  useEffect(() => {
    if (open) setB(book);
  }, [open, book]);
  const set = (patch: Partial<Book>) => setB((x) => ({ ...x, ...patch }));
  const setCover = (patch: Partial<Book['cover']>) => setB((x) => ({ ...x, cover: { ...x.cover, ...patch } }));
  const field = (label: string, value: string, onChange: (v: string) => void, big?: boolean) => (
    <View style={{ gap: 2, marginBottom: 12 }}>
      <Label>{label}</Label>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} style={{ fontFamily: big ? ui.heading : ui.body, fontSize: big ? 22 : 16, color: colors.ink, borderBottomWidth: big ? 2 : 1, borderBottomColor: big ? colors.ink : colors.lineStrong, paddingVertical: 6 }} />
    </View>
  );
  return (
    <Sheet open={open} onClose={onClose} title="Kapak ve ayarlar" width={620}>
      <View style={{ flexDirection: 'row', gap: 20, alignItems: 'flex-start' }}>
        <View style={[bookShadow, { width: 130, height: bookHeight(b, 130) }]}>
          <Cover book={b} width={130} />
        </View>
        <View style={{ flex: 1 }}>
          {field('Kitabın adı', b.title, (v) => set({ title: v }), true)}
          {field('Alt başlık', b.sub, (v) => set({ sub: v }))}
          {b.cover.style === 'rakam' ? field('Kapaktaki rakam', b.cover.num ?? '', (v) => setCover({ num: v.slice(0, 3) })) : null}
          {b.cover.style === 'renk' ? field('El yazısı not', b.cover.hand ?? '', (v) => setCover({ hand: v.slice(0, 30) })) : null}
        </View>
      </View>
      <Label style={{ marginTop: 8, marginBottom: 6 }}>Kapak düzeni</Label>
      <Segmented<CoverStyle>
        label="Kapak düzeni"
        value={b.cover.style}
        onChange={(v) => setCover({ style: v })}
        options={[
          { value: 'rakam', label: 'Rakam' },
          { value: 'renk', label: 'Renk' },
          { value: 'foto', label: 'Çizim' },
        ]}
      />
      <Label style={{ marginTop: 14, marginBottom: 8 }}>Renk</Label>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {(Object.keys(COVER_COLORS) as CoverColor[]).map((c) => (
          <Pressable key={c} accessibilityRole="radio" accessibilityLabel={COVER_COLORS[c].label} accessibilityState={{ checked: b.cover.color === c }} onPress={() => setCover({ color: c })} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COVER_COLORS[c].bg, borderWidth: 3, borderColor: b.cover.color === c ? colors.ink : 'rgba(37,34,31,0.12)' }} />
        ))}
      </View>
      <Label style={{ marginTop: 14, marginBottom: 6 }}>Boyut</Label>
      <Segmented<BookFormat>
        label="Kitap boyutu"
        value={b.format}
        onChange={(v) => set({ format: v })}
        options={(Object.keys(FORMAT_LABELS) as BookFormat[]).map((k) => ({ value: k, label: FORMAT_LABELS[k].label }))}
      />
      <View style={{ marginTop: 8 }}>
        <SwitchRow label="Sayfa numaraları" value={b.numbers} onChange={(v) => set({ numbers: v })} />
        <SwitchRow label="Baskı payı (3 mm)" value={b.bleed} onChange={(v) => set({ bleed: v })} hint="Matbaaya gönderirken gerekir" />
      </View>
      <Button
        label="Kaydet"
        style={{ marginTop: 18 }}
        onPress={() => {
          store.saveBook({ ...b, title: b.title.trim() || 'Kitap' });
          onClose();
        }}
      />
    </Sheet>
  );
}

function AddPagesSheet({ open, book, onClose, birth }: { open: boolean; book: Book; onClose: () => void; birth: string }) {
  const store = useStore();
  const [pick, setPick] = useState<string[]>([]);
  useEffect(() => {
    if (open) setPick([]);
  }, [open]);
  const candidates = sortByDate(store.saved, 'asc').filter((p) => !book.pageIds.includes(p.id));
  return (
    <Sheet open={open} onClose={onClose} title="Sayfa ekle" width={640}>
      {candidates.length === 0 ? <Body color={colors.ink2}>Defterdeki tüm sayfalar zaten bu kitapta.</Body> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {candidates.map((p) => {
          const on = pick.includes(p.id);
          return (
            <Touchable key={p.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => setPick((s) => (on ? s.filter((x) => x !== p.id) : [...s, p.id]))} style={{ width: 96, gap: 4 }}>
              <View style={[paperShadow, { shadowOpacity: 0.1 }, on ? { outlineColor: colors.cherry, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as object : null]}>
                <PageCanvas page={p} width={96} birth={birth} />
              </View>
              <View style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? colors.cherry : colors.ink, backgroundColor: on ? colors.cherry : '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Icon name="check" size={13} color="#FFFFFF" /> : null}
              </View>
              <Small numberOfLines={1}>{formatShort(p.date)}</Small>
            </Touchable>
          );
        })}
      </View>
      <Button
        label={pick.length ? `${pick.length} sayfayı ekle` : 'Sayfa seç'}
        disabled={!pick.length}
        style={{ marginTop: 18, borderRadius: radius.lg }}
        onPress={() => {
          store.addToBook(book.id, sortByDate(store.saved, 'asc').filter((p) => pick.includes(p.id)).map((p) => p.id));
          onClose();
          store.flash('Sayfalar kitaba eklendi');
        }}
      />
    </Sheet>
  );
}
