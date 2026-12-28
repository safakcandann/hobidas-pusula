# Hobidaş Pusula · Mobil 1.0.0 geliştirme sürümü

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

- Capacitor App ve Haptics, Android geri tuşu, ön plana dönüş, kamera, mikrofon ve ön plan konum izinleri hazır. Arka planda GPS durur.
- Harita kitaplığı, simgeler ve Supabase istemcisi yerel. Harita döşemeleri, canlı hava, tanıma ve sosyal içerikler ağ gerektirir.
- Yerel OAuth geri dönüşü kayıtlı olmadığı için bu geliştirme paketinde sağlayıcı düğmeleri kapalı. Mevcut web girişlerini etkilemez. Google ve Apple ile aynı hesap kimliğini, e-posta maskelemeyi ve şifresiz hesap silmeyi test et.
- Web Push telefon bildirimi sağlamaz. APNs ve FCM için izin, cihaz kaydı, çıkışta iptal, sunucu gönderimi ve fiziksel cihaz testi bekliyor.
- Başvuru öncesi gerçek derleme, imza, erişilebilirlik, gizlilik beyanları, kötüye kullanım raporları, engelleme ve hesap silme testleri gerekli.
