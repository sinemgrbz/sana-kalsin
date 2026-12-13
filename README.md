# Sana Kalsın

**Sen büyürken biriktirdiğim her şey.**
Ömer Taha için kişisel, gizli bir anı defteri: biriktir, resmet, kitaplaştır.

Uygulama bugün **duyarlı bir web uygulaması** olarak çalışır: telefon, tablet ve masaüstü tarayıcısında. Aynı kod daha sonra **iOS ve Android** uygulaması olarak derlenir (Expo + React Native). Ekranlar, veri katmanı ve sayfa çizimi her platformda ortaktır.

## Çalıştırma (Windows / macOS)

Gerekenler: Node.js 20 ya da 22.

```bash
npm install
npx expo install --fix   # paket sürümlerini Expo'nun beklediğine eşitler
npm run web              # tarayıcıda açar (http://localhost:8081)
```

Telefonda denemek için: `npm start`, ardından telefondaki **Expo Go** ile QR kodu okut.

Diğer komutlar:

| Komut | Ne yapar |
|---|---|
| `npm run build:web` | Yayınlanabilir web sürümünü `dist/` klasörüne üretir |
| `npm run typecheck` | TypeScript denetimi |
| `npm test` | Tarih, yaş, gruplama ve kitap sırası testleri |

## Neler çalışıyor (v0.1)

- **Bugün:** yaş sayacı, hızlı not, bugünün sayfaları, yarım kalanlar, son sayfalar.
- **Yeni anı:** boş sayfa ya da altı hazır sayfa tasarımı (hepsi tamamlanmış örnekle görünür).
- **Düzenleyici:** fotoğraf, yazı, el yazısı, başlık, yaş rakamı, tarih, 12 küçük çizim, 6 aile çizimi, serbest kalem; sürükle, boyutlandır, döndür, öne al, çoğalt, sil; geri al / yinele; sayfa rengi, isteğe bağlı noktalı kâğıt, sayfa tarihi; taslak ya da deftere kaydet.
  Web'de kısayollar: `⌘/Ctrl+Z` geri al, `⌘/Ctrl+Shift+Z` yinele, `⌘/Ctrl+S` kaydet, `Delete` seçili öğeyi siler.
- **Defter:** galeri / liste / takvim; gün, ay, yıl gruplama; çoklu seçim → kitap yap / kitaba ekle.
- **Sayfa:** büyük görünüm, ← → ile ya da kaydırarak çevirme, çoğalt, kitaba ekle, sil.
- **Kitaplarım:** kapak (rakam / renk / çizim), boyut (A5, A4, kare), sayfa sırası, sayfa ekle/çıkar.
- **Ön izleme:** tek sayfa (yakınlaştırmalı) ve açık kitap görünümü.
- **Ayarlar:** çocuğun adı ve doğum tarihi, örnekleri gizle/sil, yedek al (.json), yedekten yükle.
- **Fotoğraftan çizim:** izin ekranıyla birlikte örnek akış (aşağıya bak).

## Duyarlı yapı

`src/layout/useLayout.ts` üç boyut sınıfı tanımlar. Her ekran bu sınıfa göre yerleşir:

| Sınıf | Genişlik | Gezinme | Örnek |
|---|---|---|---|
| `compact` | < 640 px | Alt menü + **+** düğmesi | Telefon |
| `medium` | 640–1023 px | Solda ikon rayı | Tablet, dar pencere |
| `expanded` | ≥ 1024 px | Solda yan menü | Masaüstü |

Düzenleyici ve kitap ön izlemesi menüsüz, tam ekran çalışır. Geniş ekranda düzenleyici üç sütundur: araçlar · sayfa · ayar paneli.

## Klasörler

```
app/                 Ekranlar (Expo Router: her dosya bir adres)
  index.tsx          Bugün                 /
  defter.tsx         Defter                /defter
  yeni.tsx           Yeni anı              /yeni
  sayfa/[id].tsx     Sayfa                 /sayfa/:id
  duzenle/[id].tsx   Düzenleyici           /duzenle/:id  (yeni: /duzenle/yeni?sablon=portre)
  kitaplar/          Kitaplarım ve kitap   /kitaplar, /kitaplar/:id
  onizleme/[id].tsx  Kitap ön izleme       /onizleme/:id
  donustur.tsx       Fotoğraftan çizim     /donustur
  ayarlar.tsx        Ayarlar               /ayarlar
src/
  theme/             Renk, boşluk ve yazı tipi tokenları
  layout/            Boyut sınıfları ve ızgara hesabı
  domain/            Saf mantık: tarih, yaş, sayfa, kitap (testli, platformdan bağımsız)
  data/              Depo arayüzü, cihaz içi depolama, örnek veri
  page/              Sayfa çizici (PageCanvas) ve küçük önizleme
  book/              Kapak, kitap yaprağı, kitap sayfaları
  art/               Aile ve küçük çizimler (tasarımdan aktarılan SVG verisi)
  components/        Arayüz parçaları ve uygulama kabuğu
  services/          Fotoğraf seçimi, yedek, çizim servisi arayüzü
tests/               Mantık testleri
```

Platforma özel dosyalar `.web.ts(x)` uzantısıyla yan yana durur (ör. `kv.web.ts` web'de IndexedDB, `kv.ts` mobilde AsyncStorage). Bundler doğru olanı kendisi seçer.

## Tasarım kuralları

- Arayüz paleti: Kiraz `#D91D3D`, Tereyağı `#FFE08A`, açık krem `#FFF2CC`, kâğıt `#EEEAE2`, sıcak beyaz `#FCF9F2`, mürekkep `#25221F`. Arayüzde mavi ve pembe yok.
- **Arayüz sanat eseri değildir.** Defter ve kitap sayfaları arayüz renginden bağımsızdır; varsayılan zemin düz beyaz ya da kırık beyazdır. Noktalı doku isteğe bağlıdır.
- Sayfa içinde kart, çerçeve ya da renkli kutu yok: çizimler, fotoğraflar ve notlar sayfaya doğrudan işlenmiş gibi durur.
- Yazı tipleri: arayüzde Fredoka (başlık) ve Nunito (metin); sayfalarda Caveat (el yazısı), Kalam (defter), Fredoka (rakam).
- Her sayfa 342 × 540 birimlik mantıksal koordinatlarda saklanır ve her ekrana orantılı ölçeklenir.

## Gizlilik ve güvenlik

- Bu sürümde **her şey cihazda**: web'de tarayıcının IndexedDB'sinde, mobilde uygulama deposunda. Hesap ya da sunucu yok.
- Depoya fotoğraf, `.env` ya da anahtar girmez (`.gitignore`).
- Görsel üretim anahtarı **asla** uygulama kodunda tutulmaz. Servis bağlanınca uygulama yalnızca kendi sunucu fonksiyonumuzu çağırır; anahtar orada saklanır.
- Fotoğraf dışarı gönderilmeden önce kullanıcıya açıkça sorulur (`app/donustur.tsx`).
- **Fotoğraftan çizim servisi bu sürümde bağlı değil.** Akış izin ekranına kadar çalışır, sonra durumu açıkça söyler; fotoğraf gönderilmez ve sahte sonuç gösterilmez. Uygulamadaki aile çizimleri hazır bir kütüphanedir.

## Sonraki adımlar

1. **Supabase:** giriş (yalnızca aile), `SupabaseRepository` (`src/data/repository.ts` arayüzünü uygular), fotoğraflar için gizli Storage kovası ve satır düzeyinde güvenlik.
2. **Çizim servisi:** Supabase Edge Function + görsel üretim API'si; `src/services/illustration.ts` içindeki arayüzü uygular.
3. **PDF ve görsel dışa aktarma:** kitabı baskıya hazır PDF olarak, sayfayı PNG/JPEG olarak indirme.
4. **Mobil sürüm:** fotoğrafları uygulama klasörüne kopyalama (`expo-file-system`), EAS ile iOS/Android derlemesi.
5. Kitap sihirbazında sürükle-bırak sıralama, çoklu fotoğraf, arka plan kaldırma.
