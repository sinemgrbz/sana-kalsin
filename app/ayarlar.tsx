import { useState } from 'react';
import { View } from 'react-native';
import { DateField } from '@/components/ui/DateField';
import { Icon } from '@/components/ui/Icon';
import { Body, Button, H2, Label, PageTitle, Row, Screen, Sheet, SheetActions, Small, TextField } from '@/components/ui/kit';
import { useStore } from '@/data/store';
import { exportJson, importJson, initialData } from '@/data/repository';
import { ageAt, ageLabel, todayIso } from '@/domain/dates';
import { canOpenBackup, openBackup, saveBackup } from '@/services/backup';
import { colors, radius } from '@/theme/tokens';

export default function Settings() {
  const store = useStore();
  const { profile } = store.data;
  const [confirm, setConfirm] = useState<'' | 'reset'>('');

  return (
    <Screen max={760}>
      <PageTitle>Ayarlar</PageTitle>

      <H2 style={{ marginTop: 26, marginBottom: 8 }}>Çocuğun</H2>
      <View style={{ marginBottom: 14 }}>
        <TextField label="Adı" value={profile.childName} onChangeText={(v) => store.setProfile({ childName: v })} placeholder="Bebeğinin adı" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <View>
          <Label>Doğum tarihi</Label>
          <Small>Bugün {ageLabel(ageAt(profile.birthDate, todayIso()))}</Small>
        </View>
        <DateField label="Doğum tarihi" value={profile.birthDate} max={todayIso()} onChange={(v) => store.setProfile({ birthDate: v })} />
      </View>
      <Small style={{ marginTop: 8 }}>Sayfalardaki yaş ve tarih satırları buna göre hesaplanır.</Small>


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
      <Row icon="rotate" label="Her şeyi sil ve baştan başla" danger onPress={() => setConfirm('reset')} />

      <View style={{ marginTop: 30, padding: 18, borderRadius: radius.xl, backgroundColor: colors.cream, gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon name="lock" size={18} />
          <H2 style={{ fontSize: 18 }}>Gizlilik</H2>
        </View>
        <Body style={{ fontSize: 14, lineHeight: 21 }}>
          Bu sürümde defterin, fotoğrafların ve notların yalnızca bu cihazda (bu tarayıcıda) saklanır. Hesap yok, sunucu yok, kimseyle paylaşılmaz. Tarayıcı verilerini silersen defter de silinir; düzenli yedek almanı öneririz.
        </Body>
      </View>

      <Sheet open={confirm === 'reset'} onClose={() => setConfirm('')} title="Her şey silinsin mi?" subtitle="Tüm sayfaların ve kitapların silinir, defter boş olarak yeniden başlar. Bu geri alınamaz; önce yedek almanı öneririz.">
        <SheetActions>
          <Button
            label="Evet, her şeyi sil"
            icon="trash"
            onPress={() => {
              store.replaceAll(initialData());
              setConfirm('');
              store.flash('Defter sıfırlandı');
            }}
          />
          <Button label="Vazgeç" kind="secondary" onPress={() => setConfirm('')} />
        </SheetActions>
      </Sheet>
    </Screen>
  );
}
