import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Button, Label, Row, Segmented, Sheet, Small } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { FORMAT_LABELS } from '@/domain/pages';
import type { BookFormat, CoverColor } from '@/domain/types';
import { ui } from '@/theme/fonts';
import { colors } from '@/theme/tokens';
import { COVER_COLORS, Cover } from './BookParts';

/** Seçilen sayfalardan yeni kitap: ad, boyut ve kapak rengi. */
export function NewBookSheet({ open, onClose, pageIds, onDone }: { open: boolean; onClose: () => void; pageIds: string[]; onDone?: () => void }) {
  const store = useStore();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<BookFormat>('a5');
  const [color, setColor] = useState<CoverColor>('cherry');
  useEffect(() => {
    if (open) {
      setTitle(`${store.data.profile.childName}’nın kitabı`);
      setFormat('a5');
      setColor('cherry');
    }
  }, [open, store.data.profile.childName]);

  const preview = { id: 'x', title: title || 'Kitap', sub: `${pageIds.length} sayfa`, format, numbers: true, bleed: false, cover: { style: 'rakam' as const, color, num: '1', scene: 'kucak' as const }, pageIds, updatedAt: '' };

  const create = () => {
    const b = store.createBook({ title: title.trim() || 'Yeni kitap', sub: '', format, cover: { style: 'rakam', color, num: '1', scene: 'kucak' }, pageIds });
    onClose();
    onDone?.();
    store.flash('Kitap oluşturuldu');
    router.push(`/kitaplar/${b.id}`);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Yeni kitap">
      <View style={{ flexDirection: 'row', gap: 18, alignItems: 'flex-start' }}>
        <View style={{ borderRadius: 4, overflow: 'hidden' }}>
          <Cover book={preview} width={96} />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Label nativeID="nb-title">Kitabın adı</Label>
          <TextInput
            accessibilityLabelledBy="nb-title"
            accessibilityLabel="Kitabın adı"
            value={title}
            onChangeText={setTitle}
            style={{ fontFamily: ui.heading, fontSize: 22, color: colors.ink, borderBottomWidth: 2, borderBottomColor: colors.ink, paddingVertical: 6 }}
          />
          <Small>{pageIds.length} sayfa. Sayfalar defterde aynen kalır; kitap yalnızca onlara bağlanır.</Small>
        </View>
      </View>
      <Label style={{ marginTop: 18, marginBottom: 6 }}>Boyut</Label>
      <Segmented
        label="Kitap boyutu"
        value={format}
        onChange={setFormat}
        options={(Object.keys(FORMAT_LABELS) as BookFormat[]).map((k) => ({ value: k, label: `${FORMAT_LABELS[k].label} · ${FORMAT_LABELS[k].dims}` }))}
      />
      <Label style={{ marginTop: 16, marginBottom: 8 }}>Kapak rengi</Label>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {(Object.keys(COVER_COLORS) as CoverColor[]).map((c) => (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityLabel={COVER_COLORS[c].label}
            accessibilityState={{ checked: color === c }}
            onPress={() => setColor(c)}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COVER_COLORS[c].bg, borderWidth: 3, borderColor: color === c ? colors.ink : 'rgba(37,34,31,0.12)' }}
          />
        ))}
      </View>
      <Button label="Kitabı oluştur" onPress={create} style={{ marginTop: 22 }} disabled={!pageIds.length} />
    </Sheet>
  );
}

/** Sayfaları var olan bir kitaba ekle. */
export function AddToBookSheet({ open, onClose, pageIds, onDone }: { open: boolean; onClose: () => void; pageIds: string[]; onDone?: () => void }) {
  const store = useStore();
  const [creating, setCreating] = useState(false);
  return (
    <>
      <Sheet open={open && !creating} onClose={onClose} title="Hangi kitaba?">
        <Small style={{ marginBottom: 6 }}>Sayfa defterde olduğu gibi kalır; kitaba bir kopyası değil, bağlantısı eklenir.</Small>
        {store.books.map((b) => (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            onPress={() => {
              store.addToBook(b.id, pageIds);
              store.flash(`“${b.title}” kitabına eklendi`);
              onClose();
              onDone?.();
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, borderBottomWidth: 1, borderBottomColor: colors.line }}
          >
            <View style={{ borderRadius: 3, overflow: 'hidden' }}>
              <Cover book={b} width={40} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: ui.bodyBold, fontSize: 16, color: colors.ink }}>{b.title}</Text>
              <Small>
                {FORMAT_LABELS[b.format].label} · {b.pageIds.length} sayfa
              </Small>
            </View>
          </Pressable>
        ))}
        <Row label="+ Yeni kitap oluştur" onPress={() => setCreating(true)} />
      </Sheet>
      <NewBookSheet
        open={open && creating}
        pageIds={pageIds}
        onClose={() => {
          setCreating(false);
          onClose();
        }}
        onDone={onDone}
      />
    </>
  );
}
