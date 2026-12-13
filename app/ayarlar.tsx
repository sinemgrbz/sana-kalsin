import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { DateField } from '@/components/ui/DateField';
import { Icon } from '@/components/ui/Icon';
import { Body, Button, H1, H2, IconButton, Label, Row, Screen, Sheet, Small, SwitchRow } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { exportJson, importJson, initialData } from '@/data/repository';
import { ageAt, ageLabel, todayIso } from '@/domain/dates';
import { useLayout } from '@/layout/useLayout';
import { canOpenBackup, openBackup, saveBackup } from '@/services/backup';
import { ui } from '@/theme/fonts';
import { colors, radius } from '@/theme/tokens';

export default function Settings() {
  const router = useRouter();
  const L = useLayout();
  const store = useStore();
  const { profile } = store.data;
  const [confirm, setConfirm] = useState<'' | 'samples' | 'reset'>('');
  const sampleCount = store.data.pages.filter((p) => p.sample).length;

  return (
    <Screen max={760}>
      {L.isCompact ? (
        <View style={{ flexDirection: 'row', marginLeft: -10, minHeight: 44 }}>
          <IconButton icon="back" label="Geri" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
      ) : null}
      <H1 style={{ fontSize: 40, lineHeight: 43 }}>Ayarlar</H1>

      <H2 style={{ marginTop: 26, marginBottom: 8 }}>Çocuğun</H2>
      <Label nativeID="cn">Adı</Label>
      <TextInput
        accessibilityLabelledBy="cn"
        accessibilityLabel="Çocuğun adı"
        value={profile.childName}
        onChangeText={(v) => store.setProfile({ childName: v })}
        style={{ fontFamily: ui.heading, fontSize: 22, color: colors.ink, borderBottomWidth: 2, borderBottomColor: colors.ink, paddingVertical: 6, marginBottom: 12 }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <View>
          <Label>Doğum tarihi</Label>
          <Small>Bugün {ageLabel(ageAt(profile.birthDate, todayIso()))}</Small>
        </View>
        <DateField label="Doğum tarihi" value={profile.birthDate} max={todayIso()} onChange={(v) => store.setProfile({ birthDate: v })} />
      </View>
      <Small style={{ marginTop: 8 }}>Sayfalardaki yaş ve tarih satırları buna göre hesaplanır.</Small>

      <H2 style={{ marginTop: 30, marginBottom: 4 }}>Örnek sayfalar</H2>
      <SwitchRow label="Örnekleri göster" hint={`${sampleCount} örnek sayfa ve örnek kitaplar`} value={profile.showSamples} onChange={(v) => store.setProfile({ showSamples: v })} />
      <Row icon="trash" label="Örnekleri kalıcı olarak sil" danger onPress={() => setConfirm('samples')} />

      <H2 style={{ marginTop: 30, marginBottom: 4 }}>Yedek</H2>
      <Row icon="download" label="Defterin yedeğini al (.json)" onPress={() => saveBackup(exportJson(store.data)).then((ok) => ok && store.flash('Yedek hazırlandı'))} />
      {canOpenBackup ? (
        <Row
          icon="copy"
          label="Yedekten geri yükle"
          onPress={async () => {
            const text = await openBackup();
            if (!text) return;
            const d = importJson(text);
            if (!d) return store.flash('Bu dosya bir Sana Kalsın yedeği değil');
            store.replaceAll(d);
            store.flash('Yedek geri yüklendi');
          }}
        />
      ) : null}
      <Row icon="rotate" label="Her şeyi sil ve örneklerle baştan başla" danger onPress={() => setConfirm('reset')} />

      <View style={{ marginTop: 30, padding: 18, borderRadius: radius.xl, backgroundColor: colors.cream, gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon name="lock" size={18} />
          <H2 style={{ fontSize: 18 }}>Gizlilik</H2>
        </View>
        <Body style={{ fontSize: 14, lineHeight: 21 }}>
          Bu sürümde defterin, fotoğrafların ve notların yalnızca bu cihazda (bu tarayıcıda) saklanır. Hesap yok, sunucu yok, kimseyle paylaşılmaz. Tarayıcı verilerini silersen defter de silinir; düzenli yedek almanı öneririz.
        </Body>
      </View>

      <Sheet open={confirm === 'samples'} onClose={() => setConfirm('')} title="Örnekler silinsin mi?">
        <Body color={colors.ink3}>Örnek sayfalar ve örnek kitaplar kalıcı olarak silinir. Senin sayfaların etkilenmez.</Body>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Button label="Vazgeç" kind="secondary" grow onPress={() => setConfirm('')} />
          <Button
            label="Sil"
            grow
            onPress={() => {
              store.removeSamples();
              setConfirm('');
              store.flash('Örnekler silindi');
            }}
          />
        </View>
      </Sheet>
      <Sheet open={confirm === 'reset'} onClose={() => setConfirm('')} title="Her şey silinsin mi?">
        <Body color={colors.ink3}>Senin sayfaların ve kitapların dahil her şey silinir, örneklerle yeniden başlanır. Önce yedek almanı öneririz.</Body>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Button label="Vazgeç" kind="secondary" grow onPress={() => setConfirm('')} />
          <Button
            label="Her şeyi sil"
            grow
            onPress={() => {
              store.replaceAll(initialData());
              setConfirm('');
              store.flash('Defter sıfırlandı');
            }}
          />
        </View>
      </Sheet>
    </Screen>
  );
}
