# Hobidaş Pusulam 1.0.0 · Kapalı beta hazırlığı

Bu dal henüz test kullanıcısına dağıtılmadı. Paket kimliği taslak olarak com.hobidas.pusula seçildi. Kimliği her iki geliştirici hesabında doğrula.

## Beta 3 · 30 Aralık 2026

Derleme 7. Android test kimliği com.hobidas.pusula.beta3. Üretim kimliği ve kayıt anahtarları aynı kaldı. Önceki denemelerden bağımsız kurulur.
- Ana ekranda saat seçimi tahmin kartını değiştirir. Av başlatma ve öneri saati değişmez. Tatlı suda deniz değerleri gösterilmez.
- Favori katalog meralarına ana ekrandan erişilir. Çevrimdışı durumu başlığın altındadır.
- Çantada hızlı kategori, stok sayımı ve en fazla üç ürünün geçici karşılaştırması var. Çizimler katalog fotoğrafı sayılmaz.
- Deniz verisi her hücre için ayrı seçilir. Gelecek, geçersiz ve 36 saati geçen kayıtlar elenir. Kaynakların düzenli çalıştığına dair saha doğrulaması değildir.
- Beta 2, M21 üzerinde 2261 ms Android soğuk açılış. GPS hizmeti ekran kapanınca gözlendi. Arka planda yeni nokta ve şarjsız pil tüketimi doğrulanmadı.
- TestFlight, gerçek iPhone, Apple girişi, uzak bildirim ve kodla silme hazırlıkları Beta 2 bölümündeki koşullara bağlıdır.

## Beta 2 · 30 Aralık 2026

Derleme 6. Android deneme kimliği com.hobidas.pusula.beta2. Beta 1'i silmez. Her iki test uygulaması aynı dönüş şemasını kullanır. Girişte Beta 2'yi seç.
Dağıtım ve gerçek kullanıcı denemesi yapılmadı. Yerel sayaçlar sunucuya gitmez.

- Yeni cihazda aynı hesapla giriş yap. Bulut listesi uyarısını kontrol et. Hesap yedeğinde karşılaştırıp yalnız boş listeleri doldur.
- Otomatik yüklemeyi açıkça etkinleştir. Uçak modunda günlük kaydet. Ağı aç ve tek yükleme yapıldığını doğrula. İkinci cihaz değişiklik yaptıysa otomatik yükleme durmalı.
- Bildirim merkezinde Cihaz tanılama panelini aç. Android 11 ve üzerinde son 32 süreç kapanışı taranır. iOS MetricKit raporları geldikçe sayılır. Eksik rapor sıfır değildir.
- Fiziksel test için şarjı çıkar. Başlangıç pilini ve saati kaydet. Av başlatıp kilitli rota kaydını seç. Ekranı kilitle, güvenli bir güzergâhta 30 dakika yürü. Kilidi aç, GPS kaydını durdur. Süre, nokta, arka plan sayısı ve pil değişimini kontrol et. GPS kapalı eşdeğer bir ölçümle karşılaştır. Toplam pil tüketimini uygulamaya mal etme.
- Aynı testi konum izni reddi, kayıt sırasında durdurma ve pil tasarrufu ile tekrarla. Fiziksel cihaz sonuçları bekliyor.

### Yalnız test ortamı

1. Üretim verisi içermeyen ayrı bir Supabase projesini yapılandır. İstemcinin HP_CLOUD hedefini mutlaka doğrula. Mevcut hp_admin_roles ve kullanıcı tabloları gereklidir.
2. services/schema.sql dosyasını test ortamında uygula. services/hp-mobile2 klasörünü supabase/functions altına kopyala. JWT doğrulamasını açık bırak. Fonksiyonu yalnız test projesine dağıt.
3. Google ve Apple sağlayıcılarını, manuel kimlik bağlamayı ve com.hobidas.pusula://auth/callback adresini test projesinde ayarla. Apple gizli adresiyle ikinci profil oluşturma. Mevcut oturumdan bağla.
4. Yalnız silinebilir deneme hesabı kullan. E-posta şablonunda {{ .Token }} gerekli. Sunucuda HP_ALLOW_CLOSE=yes ve derlemede HP_MOBILE_SERVICES=close kullan. Yönetici ve eksik ikinci adım reddedilmeli. Silmeden önce bağlı dosyalar, sağlayıcı iptalleri ve veri saklama kurallarını incele.
5. Android için doğru paket kimliğine ait google-services.json dosyasını mobile/android/app içine yerel olarak koy. FCM_SERVICE_ACCOUNT yalnız Edge Function gizlisidir. iOS için Apple Push Notifications yetkili profil ve APNS_TEAM_ID, APNS_KEY_ID, APNS_P8, APNS_MODE gerekir. Geliştirmede sandbox, TestFlight için production kullan. İmzalı arşivde aps-environment değerini doğrula.
6. HP_MOBILE_SERVICES=android,ios,close ile yalnız hazır hizmetleri derle. iOS cihaz denemesinde Push.entitlements dosyasını imzaya ekle. archive.mjs bunu iOS bayrağıyla yapar. Her değişiklikten sonra npm run sync çalıştır. Dağıtılan varsayılan deneme paketinde uzaktan kayıt ve kodla silme kapalıdır.
7. Her iki telefonda izin reddini, deneme bildirimini, kayıt iptalini ve çıkıştan sonra oturum kaydının silinmesini kontrol et. Yalnız kendi cihazına sabit test bildirimi desteklenir. Mesaj/davet olayları için sunucu tetikleyicisi bağlı değildir.

## Beta 1 adayı · 30 Aralık 2026

Derleme 5. Android deneme kimliği com.hobidas.pusula.beta1. RC2 cihazda ayrı kalır. Yerel kayıtlar kendiliğinden taşınmaz.
Aynı hesapla girişten sonra yedeği karşılaştır ve yalnız boş listeleri doldur. GPS izlerini ayrıca koru.
İki test uygulaması aynı OAuth dönüşünü dinler. Android sorarsa yeni uygulamayı seç.
Simgeye basılı tutup Meralar ve Çantam açılışlarını hem soğuk hem sıcak başlatmada dene.
Av hazırlığı, ekipman bakımı ve dönüş saati için ayrı hatırlatma kur. Birini silince diğerleri kalmalı.
Sistem bildirimleri gecikebilir. Dönüş için bağımsız alarm kullan.

## RC2 · 29 Aralık 2026

Android test kimliği com.hobidas.pusula.rc2, sürüm kodu 4. Her GitHub test makinesinin geçici imzası farklı olabilir. Kaldırmadan önce yerel verileri ve hesap yedeğini karşılaştır. Kod, iOS ve Android üzerinde açık tema için beyaz, koyu tema için siyah kenar yüzeyleri kullanır. Android WebView 99 için harita kapsayıcısı ve istek zaman aşımı desteği eklendi. Gerçek iPhone görünümü ayrıca doğrulanmalı.

## RC1 · 28 Aralık 2026

- Android deneme paketinin kimliği com.hobidas.pusula.rc1. Önceki test kurulumunu ve verilerini silmez. Mağaza kimliği değişmez.
- Hesap yedeği için eski uygulamada avı bitir. Ayarlar → Yedekleme → Hesap yedeği bölümünde hesap ve kapsamı doğrula. Özel meralar ve av seansları için geniş kapsamı seç. Bulut yedeğini karşılaştır. RC1'de aynı hesapla giriş yap. Önce karşılaştırıp yalnız boş listeleri al. Yerel GPS izleri ve kapaklar ayrıca korunmalı. Eski uygulamayı silme.
- Android ana ekran bileşeni Meralar ve Çantam kısayollarını açar. Kilit ekranı koşulları ve saat uygulamaları yok.
- Standart GPS arka planda durur. Devam eden avda ayrı onayla ekran kilitliyken kayıt denenebilir. Noktalar cihazda kalır. Kayıt durdurma, izin reddi, ekran kilidi ve pil kısıtlamalarını gerçek cihazda dene. Uygulama sonlandırıldıktan sonra kayıt garantisi yok.
- Mobil istemci bölgesel NOAA verisini doğrudan ister. Gönderilen sınırlar sabittir. Kişisel konum gönderilmez. Son geçerli genel model ve gözlem verileri IndexedDB'de tutulur. METAR sınırı iki saat, Copernicus sınırı 36 saattir.
- Çevrimdışı harita Natural Earth 1:10m kıyı taslağını kullanır. Ayrıntılı sokak, derinlik veya seyir haritası değildir.
- Profilde kamış ve makine istatistikleri en az beş dakika süren tamamlanmış avlardan hesaplanır. Boş avlar dahildir.
- macOS'ta Node 24, Xcode ve kendi Apple hesabını kullan. mobile altında npm ci ve npm run ios çalıştır. Signing & Capabilities altında kendi takımını seç. Ödünç bilgisayarda ayrı kullanıcı profili aç.
- Fiziksel cihaz, Apple sağlayıcısı, OAuth dönüşü, uzaktan bildirim, hesap silme ve MFA doğrulaması bekliyor. Mağaza dağıtımı yok.
- Katalogdaki 365 eksik ürünün kullanım izinleri, tüm dip doğrulamaları, dil kapsamı, etiketli balık test kümesi ve yeterli saha sonuçları açık. Sayılar saha doğruluğu anlamına gelmez.

## Otomatik kontroller

- mobile-v1 güncellemelerinde GitHub Actions iki ayrı derleme çalıştırır. Son commit için iki sonucu ayrı kontrol et.
- Android debug APK ve imzasız release AAB derlenir. iOS simülatörü için imzasız uygulama derlenir. Dosyalar herkese açık yayımlanmaz.
- mobile altında npm ci, npm run sync ve npm test çalıştır. Playwright ile python offline.py çalıştır.
- Çevrimdışı testte telefon bildirimleri ve ağ durumu taklit edilir. Harita döşemeleri indirilmez.
- Son 24 saatin genel mera tahminleri bildirim merkezinde bulunur. Bunlar canlı ölçüm değildir.
- Av kartı her tür için bir yerel hatırlatma planlar. Aynı kimlikte yeni hatırlatma öncekinin yerini alır.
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

mobile altında Node 24 kullan. HP_BUILD en az 7 olmalı. Her yüklemede artır. HP_PUSH_TEST ayarını kaldır.
Anahtarları, profilleri veya parolaları depoya ekleme. Gizli değerleri yerel güvenli ortamdan sağla.

- iOS için Mac üzerinde Xcode hesabını ve imzalama profilini hazırla. HP_TEAM_ID ve HP_BUILD tanımlayıp node archive.mjs ios çalıştır.
- Oluşan archives dizinindeki xcarchive dosyasını Xcode Organizer ile doğrula. TestFlight grubuna geçmeden önce kayıt ve test notlarını gözden geçir.
- Android için JDK 21 ve Android SDK kullan. HP_BUILD, HP_KEYSTORE, HP_STORE_PASSWORD, HP_KEY_ALIAS ve HP_KEY_PASSWORD tanımla.
- HP_KEYSTORE depo dışındaki mutlak yol olmalı. macOS veya Linux üzerinde node archive.mjs android çalıştır.
- Android çıktıları android/app/build/outputs altında apk/release/app-release.apk ve bundle/release/app-release.aab dosyalarıdır.
- İki çıktının imzası seçtiğin sertifikayla karşılaştırılır. Anahtarı yedekle. Sonraki yerel sürümlerde aynı anahtarı kullan.
- Kalıcı imzalı APK mağaza kimliğini kullanır. Geçici Beta 1 APK’sından ayrı kurulur. Test hesaplarını ve kayıtlarını önce karşılaştır.
- Play Console kapalı test grubunu kontrol et.

İki komut da yerelde kalır. Gizlilik beyanları, destek adresi, test hesabı, testçi listesi ve dağıtım onayı ayrıca bekleniyor.
