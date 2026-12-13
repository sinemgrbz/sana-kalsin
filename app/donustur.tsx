import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { FamilyArt } from '@/art/Art';
import { Icon } from '@/components/ui/Icon';
import { Body, Button, H1, IconButton, Screen, Sheet, Small, Touchable } from '@/components/ui/kit';
import { make } from '@/domain/elements';
import { useLayout } from '@/layout/useLayout';
import { handOff } from '@/services/handoff';
import { illustrationService, STYLES, type IllustrationStyle } from '@/services/illustration';
import { pickPhoto, type PickedPhoto } from '@/services/photos';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

/**
 * Fotoğraftan çizim akışı. Servis bağlı değilken bunu açıkça söyler ve fotoğrafı göndermez;
 * hazır çizim kütüphanesini ya da fotoğrafın kendisini önerir.
 */
export default function Transform() {
  const router = useRouter();
  const L = useLayout();
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [style, setStyle] = useState<IllustrationStyle>('suluboya');
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<'' | 'unavailable' | 'error'>('');
  const styleLabel = STYLES.find((s) => s.key === style)?.label ?? '';

  const choose = async () => {
    const p = await pickPhoto();
    if (p) {
      setPhoto(p);
      setResult('');
    }
  };

  const send = async () => {
    setConsent(false);
    if (!illustrationService.configured || !photo) {
      setResult('unavailable');
      return;
    }
    try {
      await illustrationService.transform(photo.uri, style);
    } catch {
      setResult('error');
    }
  };

  const usePhoto = () => {
    if (!photo) return;
    handOff([make.photo(photo.uri, photo.aspect, 60)]);
    router.replace('/duzenle/yeni?sablon=blank');
  };

  const imgW = L.isCompact ? L.contentWidth : Math.min(520, L.contentWidth / 2);

  const left = (
    <View style={[styles.photoBox, { width: imgW, height: Math.round(imgW * 0.8) }]}>
      {photo ? (
        <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Seçilen fotoğraf" />
      ) : (
        <View style={{ alignItems: 'center', gap: 12, padding: 22 }}>
          <Icon name="photo" size={40} color={colors.cherry} />
          <Text style={{ fontFamily: ui.heading, fontSize: 21, color: colors.ink, textAlign: 'center' }}>Galeriden bir fotoğraf seç</Text>
          <Small style={{ textAlign: 'center', fontSize: 14, lineHeight: 20 }}>Fotoğraf yalnızca senin onayınla, yalnızca çizim için gönderilir. Orijinali defterinde ayrı kalır.</Small>
          <Button label="Fotoğraf seç" icon="photo" onPress={choose} />
        </View>
      )}
    </View>
  );

  const right = (
    <View style={{ flex: L.isWide ? 1 : undefined, gap: 14 }}>
      <View style={styles.note}>
        <Icon name="lock" size={18} color={colors.ink} />
        <Body style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>
          Bu sürümde çizim servisi henüz bağlı değil. Akışı deneyebilirsin; fotoğrafın hiçbir yere gönderilmez ve sahte bir sonuç gösterilmez.
        </Body>
      </View>
      <Text style={{ fontFamily: ui.heading, fontSize: 20, color: colors.ink }}>Bir stil seç</Text>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {STYLES.map((s) => {
          const on = s.key === style;
          return (
            <Touchable key={s.key} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setStyle(s.key)} style={[styles.styleChip, on ? { backgroundColor: colors.ink } : null]}>
              <Text style={{ fontFamily: ui.bodyBold, fontSize: 14, color: on ? colors.warmWhite : colors.ink }}>{s.label}</Text>
            </Touchable>
          );
        })}
      </View>
      {photo ? (
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Button label={`${styleLabel} olarak çiz`} icon="sparkle" onPress={() => setConsent(true)} />
          <Button label="Başka fotoğraf" kind="secondary" onPress={choose} />
        </View>
      ) : null}
      {result ? (
        <View style={styles.result} accessibilityLiveRegion="polite">
          <Text style={{ fontFamily: ui.heading, fontSize: 19, color: colors.ink }}>{result === 'unavailable' ? 'Çizim servisi bağlı değil' : 'Çizim yapılamadı'}</Text>
          <Body style={{ fontSize: 14, lineHeight: 20 }}>
            Fotoğrafın gönderilmedi. İstersen fotoğrafı sayfaya olduğu gibi ekleyebilir ya da hazır çizim kütüphanesinden bir sayfa başlatabilirsin.
          </Body>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <Button label="Fotoğrafı sayfaya ekle" size="sm" onPress={usePhoto} />
            <Button label="Hazır çizimle sayfa yap" size="sm" kind="secondary" onPress={() => router.replace('/duzenle/yeni?sablon=portre')} />
          </View>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 6 }}>
        <FamilyArt kind="kucak" width={84} height={68} bare />
        <Small style={{ flex: 1 }}>Uygulamadaki aile çizimleri hazır bir kütüphanedir; fotoğraftan üretilmiş değildir.</Small>
      </View>
    </View>
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: -10, minHeight: 44 }}>
        <IconButton icon="back" label="Geri" onPress={() => (router.canGoBack() ? router.back() : router.replace('/yeni'))} />
      </View>
      <H1 style={{ fontSize: L.isCompact ? 32 : 42, lineHeight: L.isCompact ? 35 : 45 }}>Fotoğrafı çizime dönüştür</H1>
      <View style={[{ marginTop: 20, gap: 22 }, L.isWide ? { flexDirection: 'row', alignItems: 'flex-start', gap: 36 } : null]}>
        {left}
        {right}
      </View>

      <Sheet open={consent} onClose={() => setConsent(false)} title="Fotoğrafın dışarıya gönderilecek">
        <Body color={colors.ink3}>
          Çizim için bu fotoğraf, sunucumuz üzerinden harici bir yapay zekâ görsel servisine gönderilir. Orijinali defterinde gizli ve ayrı kalır. Servisin fotoğrafı ne kadar sakladığını gizlilik sayfasında anlatıyoruz.
        </Body>
        <Text style={{ fontFamily: ui.bodyBold, fontSize: 14, color: colors.ink, marginTop: 12 }}>Stil: {styleLabel}</Text>
        <Button label="Anladım, gönder" onPress={send} style={{ marginTop: 16 }} />
        <Button label="Vazgeç" kind="ghost" onPress={() => setConsent(false)} style={{ marginTop: 6 }} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoBox: { borderRadius: radius.xl, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  note: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: colors.paper },
  styleChip: { height: 40, paddingHorizontal: 16, borderRadius: radius.md, backgroundColor: colors.paper, justifyContent: 'center' },
  result: { gap: 10, padding: 16, borderRadius: radius.lg, backgroundColor: colors.cream },
});
