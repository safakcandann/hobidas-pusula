# Hobidaş Pusula 1.0.0 · Kapalı beta hazırlığı

Bu dal henüz test kullanıcısına dağıtılmadı. Paket kimliği taslak olarak com.hobidas.pusula seçildi. Kimliği her iki geliştirici hesabında doğrula.

## Otomatik kontroller

- mobile-v1 güncellemelerinde GitHub Actions iki ayrı derleme çalıştırır. Son commit için iki sonucu ayrı kontrol et.
- Android debug APK ve imzasız release AAB derlenir. iOS simülatörü için imzasız uygulama derlenir. Dosyalar herkese açık yayımlanmaz.
- mobile altında npm ci, npm run sync ve npm test çalıştır. Playwright ile python offline.py çalıştır.
- Çevrimdışı testte telefon bildirimleri ve ağ durumu taklit edilir. Harita döşemeleri indirilmez.
- Son 24 saatin genel mera tahminleri bildirim merkezinde bulunur. Bunlar canlı ölçüm değildir.
- Av kartı cihaz saatinde tek yerel hatırlatma planlar. Aynı kimlikte yeni hatırlatma öncekinin yerini alır.
- Uzak teslimat kapalıdır. APNs için yetki ve profil, Android için Firebase yapılandırması gerekir.
- Sadece test derlemesinde HP_PUSH_TEST=ios veya HP_PUSH_TEST=android ile npm run sync çalıştırılabilir.
- Android için android/app/google-services.json gerekir. Kayıt denemesi anahtarı göstermez, kaydetmez veya uygulama sunucusuna göndermez.
- Uzaktan teslimat için kullanıcı onayı, cihaz eşlemesi, oturum kapatınca silme, sunucu göndericisi ve gerçek teslimat testi bekleniyor.

## Cihaz testi bekleyenler

Her satır için cihaz, işletim sistemi, build numarası, tarih, beklenen ve gerçekleşen sonucu kaydet. Özel verileri ekleme.

| Senaryo | Başarı ölçütü | iPhone | Android |
| --- | --- | --- | --- |
| İlk kurulum ve mevcut hesap | Aynı hesap ve av geçmişi geri gelir. Yeni profil açılmaz. | Bekliyor | Bekliyor |
| Google giriş ve iptal | Sistem tarayıcısından doğru hesaba dönülür. İptal oturumu bozmaz. | Bekliyor | Bekliyor |
| Kamera, galeri ve barkod | İzin reddi ve iptal sonrası ekran kullanılabilir. | Bekliyor | Bekliyor |
| GPS ve elle seçilen mera | İzin reddi seçimi silmez. Arka planda rota durur. | Bekliyor | Bekliyor |
| Uçak modu | Avı bitir, kapat, tekrar aç. Geçmişte tek kayıt kalır. | Bekliyor | Bekliyor |
| Yedek | Otomatik yedeği açıp yeniden bağlan. Yalnız doğru hesaba aktarılır. | Bekliyor | Bekliyor |
| Hatırlatma | Kilitli telefona bir kez gelir. İptal edilen bildirim gelmez. | Bekliyor | Bekliyor |
| Hikâye ve mesaj | Test hesaplarında bildirme, engelleme, engeli kaldırma ve erişim kontrolü çalışır. | Bekliyor | Bekliyor |
| Hesap güvenliği | Test ortamında kurtarma, veri indirme, silme ve eski oturum kontrol edilir. | Bekliyor | Bekliyor |
| Ekran ve erişilebilirlik | Büyük yazı, çentik, klavye, geri dönüş ve koyu tema denenir. | Bekliyor | Bekliyor |

Supabase dönüş listesinde com.hobidas.pusula://auth/callback doğrulanmalı. Apple sağlayıcısı etkinleştirilip gerçek cihazda sınanmalı.
Canlı kullanıcı verisiyle silme veya moderasyon testi yapma. Mevcut hesapla eşleşmeyi ve yalnız cihazdaki kayıtların aktarımını ayrı doğrula.

## İmzalı aday oluşturma

mobile altında Node 24 kullan. HP_BUILD değerini her yüklemede artır. HP_PUSH_TEST ayarını kaldır.
Anahtarları, profilleri veya parolaları depoya ekleme. Gizli değerleri yerel güvenli ortamdan sağla.

- iOS için Mac üzerinde Xcode hesabını ve imzalama profilini hazırla. HP_TEAM_ID ve HP_BUILD tanımlayıp node archive.mjs ios çalıştır.
- Oluşan archives dizinindeki xcarchive dosyasını Xcode Organizer ile doğrula. TestFlight grubuna geçmeden önce kayıt ve test notlarını gözden geçir.
- Android için JDK 21 ve Android SDK kullan. HP_BUILD, HP_KEYSTORE, HP_STORE_PASSWORD, HP_KEY_ALIAS ve HP_KEY_PASSWORD tanımla.
- HP_KEYSTORE depo dışındaki mutlak yol olmalı. macOS veya Linux üzerinde node archive.mjs android çalıştır.
- android/app/build/outputs/bundle/release/app-release.aab için imza sahibini ayrıca doğrula. Play Console kapalı test grubunu kontrol et.

İki komut da yerelde kalır. Gizlilik beyanları, destek adresi, test hesabı, testçi listesi ve dağıtım onayı ayrıca bekleniyor.
