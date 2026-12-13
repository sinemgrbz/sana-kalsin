import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { bookHeight, bookShadow, Cover } from '@/book/BookParts';
import { NewBookSheet } from '@/book/BookSheets';
import { Body, Button, H1, Screen, Small, Touchable } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { FORMAT_LABELS, sortByDate } from '@/domain/pages';
import { gridFor, useLayout } from '@/layout/useLayout';
import { ui } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

export default function Books() {
  const router = useRouter();
  const L = useLayout();
  const store = useStore();
  const [creating, setCreating] = useState(false);
  const { item } = gridFor(L.contentWidth, L.isCompact ? 150 : 190, L.isCompact ? 16 : 28, 2, 6);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', minHeight: 44 }}>
        <Button label="Yeni kitap" icon="plus" kind="secondary" size="sm" onPress={() => setCreating(true)} />
      </View>
      <H1 style={{ fontSize: L.isCompact ? 44 : 52, lineHeight: L.isCompact ? 46 : 54, marginTop: 4 }}>Kitaplarım</H1>
      <Body color={colors.ink2} style={{ marginTop: 6 }}>
        Defter sayfalarından hazırlanan hatıra kitapları.
      </Body>
      {store.books.length === 0 ? (
        <View style={{ marginTop: 24, padding: 20, borderRadius: 24, backgroundColor: colors.paper, gap: 12, alignItems: 'flex-start' }}>
          <Body>Henüz kitap yok. Defterden sayfa seçip “Kitap yap”a dokun ya da buradan başla.</Body>
          <Button label="Yeni kitap" size="sm" onPress={() => setCreating(true)} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: L.isCompact ? 16 : 28, rowGap: 28, marginTop: 24, alignItems: 'flex-end' }}>
          {store.books.map((b) => (
            <Touchable key={b.id} accessibilityRole="button" accessibilityLabel={b.title} onPress={() => router.push(`/kitaplar/${b.id}`)} hoverStyle={{ transform: [{ translateY: -3 }] }} style={{ width: item, gap: 10 }}>
              <View style={[bookShadow, { width: item, height: bookHeight(b, item) }]}>
                <Cover book={b} width={item} />
                <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.08)' }} />
              </View>
              <View>
                <Text style={{ fontFamily: ui.bodyBold, fontSize: 15, lineHeight: 19, color: colors.ink }} numberOfLines={2}>
                  {b.title}
                </Text>
                <Small>
                  {FORMAT_LABELS[b.format].label} · {b.pageIds.length} sayfa{b.sample ? ' · örnek' : ''}
                </Small>
              </View>
            </Touchable>
          ))}
        </View>
      )}
      <NewBookSheet open={creating} onClose={() => setCreating(false)} pageIds={sortByDate(store.saved, 'asc').map((p) => p.id)} />
    </Screen>
  );
}

