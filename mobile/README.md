# Hobidaş Pusulam · Mobil 1.0.0 geliştirme sürümü

Bu dal V23'ün kaynaklarını yerel uygulama dosyalarına dönüştürür. Canlı web sitesini yüklemez. Paket kimliği com.hobidas.pusula geliştirme için seçildi. Mağaza kaydı veya imza yok.

## Kurulum

Node 24 ile mobile dizininde çalıştır.

```sh
npm ci
npm run sync
npm test
```

İkonlar ve açılış görselleri mevcut logo-512.png dosyasından üretilir. Üretilen dosyalar Git dışında kalır. Üretim için yüksek çözünürlüklü özgün simgeyi incele. Xcode için npm run ios, Android Studio için npm run android kullan. Komutlar imzalama yapmaz.

## Doğrulama

Playwright kurulu ortamda python offline.py iki uygulamaya kopyalanan dosyaları Chromium'da dış bağlantısız açar. TEST_CHROME ile tarayıcı yolu verilebilir. Bu kontrol simülatör veya cihaz testi yerine geçmez.

- Capacitor App ve Haptics, Android geri tuşu, ön plana dönüş, kamera, mikrofon ve ön plan konum izinleri hazır. Standart modda GPS arka planda durur. RC1 kilitli ekran kaydı için ayrı onay ister.
- Harita kitaplığı, simgeler ve Supabase istemcisi yerel. Harita döşemeleri, canlı hava, tanıma ve sosyal içerikler ağ gerektirir.
- V0.2 Google ve Apple için sistem tarayıcısını ve uygulama dönüşünü kullanır. Sağlayıcı düğmeleri Supabase ayarına bağlıdır.
- Web Push telefon bildirimi sağlamaz. APNs ve FCM için izin, cihaz kaydı, çıkışta iptal, sunucu gönderimi ve fiziksel cihaz testi bekliyor.
- Başvuru öncesi gerçek derleme, imza, erişilebilirlik, gizlilik beyanları, kötüye kullanım raporları, engelleme ve hesap silme testleri gerekli.

## V0.2 · Hesap geçişi

Uygulamanın mağaza sürüm numarası 1.0.0 olarak kalır. V0.2 bir geliştirme aşamasıdır.

- 28 Aralık 2026 kontrolünde genel Supabase ayarlarında Google etkin, Apple kapalıydı. Sunucu yapılandırması değiştirilmedi.
- Uygulama dönüş adresi `com.hobidas.pusula://auth/callback`. Supabase Authentication URL Configuration içindeki Redirect URLs listesinde bu tam adres doğrulanmalı. Mevcut web adresini koru. Sağlayıcı tarafındaki Supabase OAuth adresini değiştirme.
- Apple sağlayıcısını, manuel hesap bağlamayı ve fiziksel cihaz dönüşünü ayrıca doğrula. Hesap silme formu hâlâ parola istiyor. Apple ile oturum açma ve şifresiz silme doğrulanmadan başvuru yapma.
- Mevcut üyeler önce eski yöntemle giriş yapar. Ayarlar → Giriş yöntemleri içinden yeni sağlayıcıyı bağlar. Farklı hesap kimlikleri otomatik birleşmez.
- Ayarlar → Yedekleme ve eşitleme → Hesap yedeği → Karşılaştır. Yalnız boş listeleri al seçeneği çantayı, günlüğü ve tür kayıtlarını kapsar. Geniş yedek seçilirse avlar, özel meralar, favoriler ve takımlar da değerlendirilir. Dolu listeler, fotoğraflar, notlar ve GPS rotaları aktarılmaz. İşlem sonrasında otomatik yükleme durur. Ayrı Buluttan al seçeneği dolu listelerin yerini alabilir.
- Web hesabını veya tarayıcı verisini aktarılan kayıtları karşılaştırmadan silme.

### İzole test

Proje kökünde Python Playwright ve TEST_CHROME ile çalıştır. Önce mobile dizininde npm ci ve npm run sync çalıştırılmalı.

```sh
for platform in ios/App/App/public android/app/src/main/assets/public
do
  MOBILE02="$platform" python tests/mobile19.py
  MOBILE02="$platform" python tests/mobile18.py
done
```

Testlerde mobil dosyalar gerçek Supabase JS istemcisiyle çalışır. Tarayıcı köprüsü, OAuth sunucuları ve yedek servisleri simüle edilir. Fiziksel cihaz veya canlı kullanıcı testi değildir.

## V0.3 · Donanım

- Hikâye ve ürün fotoğrafları için sistem kamerası ve tek fotoğraf seçimi. Uygulama galeriye otomatik kayıt istemez. Balığı Tanı kamerayla çalışır. Analiz için ayrıca kullanıcı onayı gerekir.
- Çantam → Katalog → Barkodla bul. Kamerayla tarama veya elle girişten sonra kontrol basamağı doğrulanır. Ürün bağlantısı kullanıcının onayıyla cihazda tutulur. Harici barkod veritabanı yoktur.
- Ayarlar → Saha modu ve görünüm → İzinleri kontrol et. Durumlar eklentinin bildirdiği değerlerdir. İzin değişikliği işletim sistemi ayarlarından yapılır. Yaklaşık konum ile hassas izin ayrıdır.
- GPS izni önceden verilmediyse açılışta otomatik istenmez. Konumu yenile veya GPS başlat işlemi ile alınır. Haritada elle seçilen mera önceliklidir. Rota kaydı ön plandadır. Arka plana geçişte durur, dönüşte yeniden başlatılması gerekir.
- Barkod eklentisi Android alt sınırını API 24'ten API 26'ya yükseltti. Android 8.0 ve üzeri hedeflenir.
- npm test eklenti kayıtlarını ve donanım adaptörünü denetler. Aşağıdaki iki testte donanım, hesaplar, hava ve sunucu taklit edilir. Uygulama mağazası derlemesi veya gerçek cihaz testi değildir.

```sh
MOBILE03=ios/App/App/public python tests/mobile221.py
MOBILE03=android/app/src/main/assets/public WIDTH=360 python tests/mobile221.py
```

Fiziksel testlerde kamera iptali, galeri kısıtı, konum reddi, uygulama geçişi, titreşim ve gerçek ürün barkodları kontrol edilecek.

## Kapalı beta

[Hazırlık ve cihaz testleri](BETA.md) dosyasını kontrol et. İmzalı arşiv komutu mağazaya yükleme yapmaz.
