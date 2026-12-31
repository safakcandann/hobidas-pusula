# Hobidaş Pusulam 1.0.0 mağaza hazırlığı

31 Aralık 2026 · Hedef başlangıç 4 Ocak 2027

İki geliştirici hesabı da henüz açılmadı. İlk hedef TestFlight ile Google Play kapalı test kanalları. Yayın tarihi incelemelerden sonra kesinleşir.

## İlk gün

- [ ] Yayıncı türünü ve mağazalarda görünecek adı belirle. [Apple Developer](https://developer.apple.com/programs/enroll/) ve [Google Play Console](https://play.google.com/console/signup) kayıtlarını tamamla.
- [ ] Hesapların doğrulanmasını takip et. Yeni kişisel Google Play hesabı için [kapalı test koşullarını](https://support.google.com/googleplay/android-developer/answer/14151465?hl=tr) kontrol et. Üretim erişimi başvurusundan önce en az 12 katılımcı kesintisiz 14 gün testte kalmalı.
- [ ] com.hobidas.pusula kimliğinin kullanılabilirliğini iki hesapta doğrula. Üretim paketine beta31 veya beta32 ekleme.
- [ ] Mağaza başlığı, kısa açıklama, destek bağlantısı, gizlilik adresi, yaş derecesi ve incelemeye özel boş test hesabını hazırla. Gerçek kişilerin verilerini veya özel mesajları ekran görüntülerinde kullanma.

## Android

- [ ] Google Play uygulama kaydı, Play App Signing ve güvenli yedekli yükleme anahtarını hazırla. Beta 3.2 geçici anahtar ve ayrı paket kimliği kullanıyor.
- [ ] mobile/archive.mjs ile kalıcı yükleme anahtarından imzalı AAB üret. Sürüm kodunu Play Console geçmişinden yüksek seç. Parola ve anahtarları repoya yükleme.
- [ ] Android yapılandırmasında minSdk 26 ve targetSdk 36. Konum servisinin birleştirilmiş manifestini, izin reddini ve arka plan rota davranışını doğrula.
- [ ] Play Veri Güvenliği ve [hesap silme bağlantısını](https://support.google.com/googleplay/android-developer/answer/13327111) kullanıcı akışıyla karşılaştır. Mevcut gizlilik sayfasındaki talep yöntemini dışarıdan dene.

## iOS

- [ ] iOS projesinde ana ekran hızlı işlemleri mevcut. Android FieldWidget karşılığı için ayrı bir iOS widget hedefi görünmüyor. Bu özellik ilk sürüm sonrası değerlendirilebilir.
- [ ] App ID, dağıtım sertifikası, profil, ekip kimliği ve App Store Connect kaydını tamamla. Mevcut CI adımı imzasız derliyor.
- [ ] Arşivin gizlilik raporunu, SDK beyanlarını ve arka plan konum gerekçesini doğrula. App hedefinde ayrı PrivacyInfo.xcprivacy dosyası doğrulanamadı.
- [ ] Bildirim kullanılacaksa dağıtım profilindeki APNs yetkisini ve imzalı uygulamadaki ortamı kontrol et. Kaynak Push.entitlements geliştirme değerinde.
- [ ] mobile/archive.mjs ile imzalı arşiv üret. Xcode Organizer üzerinden doğrula ve TestFlight’a yükle. [Apple yükleme rehberi](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/).

## İki platformda da gerçek cihaz kontrolü

- [ ] İlk açılışta giriş ve kayıt, misafir tercihi, e-posta doğrulaması, parola sıfırlama ve mevcut oturum. Yeni hesap açmadan önce ve sonra yerel av kayıtlarını karşılaştır.
- [ ] Kayıt doğrulama ve parola sıfırlama e-postaları şu anda web adresine yönleniyor. İki telefonda e-postadan dönüşü ve uygulamadaki oturumun nasıl açıldığını dene.
- [ ] Apple ve Google sağlayıcılarını test ortamında doğrula. com.hobidas.pusula://auth/callback dönüşünü dene. Eski betalar aynı adresi dinleyebilir.
- [ ] Bildirim kullanılacaksa FCM ve APNs teslimatı, izin iptali ve çıkıştan sonra cihaz kayıtlarının kaldırılması. Yerel hatırlatıcıları ayrıca dene.
- [ ] Yalnız deneme hesabında MFA, hesap silme, şikâyet ve engelleme yollarını doğrula. [Apple hesap silme kılavuzu](https://developer.apple.com/support/offering-account-deletion-in-your-app/).
- [ ] Kamera, mikrofon, barkod, çevrimdışı av kaydı ve tekil eşitleme. Koyu tema ve saha modunda mera puanı, av saati, ekipman adedi, klavye ve büyük yazı testi.
- [ ] Doğrulanmamış uzak hizmetleri etkinleştirme. BETA.md içindeki test tablosuna cihaz modelini ve sonucu yaz.
