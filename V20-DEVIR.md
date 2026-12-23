# V20.0.0 · Geliştirme

Temel sürüm V19.0.0, fdc52c2549da6cb81d5d21c65fb1a6b9698d3d4a. Canlı Supabase değişikliği veya mağaza yayını yok.

## İlk paket

- Ayarlar → Hesap güvenliği. Kimliği sunucudan doğrulayıp onay sonrasında yalnız diğer oturumları kapatır. Mevcut oturum ve yerel veriler korunur. Önceden verilen erişim anahtarları süreleri bitene kadar çalışabilir. Push aboneliklerini kaldırmaz.
- Ayarlar → Yedekleme ve eşitleme → Hesap yedeği. Bulut verilerini indir seçeneği doğrulanan yedek alanlarını JSON olarak alır. Fotoğraflar ve topluluk verileri dahil değildir. Dosya özel konum içerebilir.
- Av geçmişlerini birleştir seçeneği geniş yedekteki tamamlanan avları cihazla karşılaştırır. Başlangıç zamanı aynı, içeriği farklı kayıtlar işlemi durdurur. Devam eden av varken çalışmaz. Silinmiş kayıtlar tekrar gelebilir. Karşılıklı ekleme öncesinde adetleri kontrol et. Bulut sürümü değişirse koşullu yazma durur. Bulut yazıldıktan sonra cihaz yazımı başarısız olursa yeniden karşılaştır. Çanta ve diğer alanları değiştirmez. Birleştirme sonrasında otomatik gönderim durur.
- Daha önce otomatik yüklemeyi açmış kullanıcı çevrimdışıyken değişiklik yaparsa cihaz bekleyen işlem işaretini saklar. Bağlantı döndüğünde veya uygulama açıldığında son yerel durumu aynı hesaba göndermeyi dener. Her değişikliğin ayrı sürümü tutulmaz. Sunucu hataları ve sürüm çakışmaları yüklemeyi durdurabilir. Çıkış bekleyen işareti kaldırır.

## Kontrol ve kalan işler

İzole Chromium testleri için tests/mobile18.py, tests/mobile19.py ve tests/mobile20.py kullanılır. TEST_CHROME ve TEST_ASSETS yerel Chromium çalıştırıcısı ile Leaflet ve Supabase JS test dosyalarını göstermeli. Sürüm kontrolü için node tests/release.test.cjs çalıştırılır.

Gerçek iki cihaz, Google dönüşü, erişim süresinin dolması, ortak cihazda hesap değişimi ve çevrimdışı yeniden açılış doğrulanmalı. Tam çift yönlü eşitleme için kalıcı kayıt kimlikleri, silme geçmişi ve çakışma çözümü gerekli. Tüm hesapta ikinci adım zorunluluğu, doğrulayıcı kaybında kurtarma, yalnız Google üyeliğinde silme, tam veri dışa aktarımı, Apple ve gizli mera izinleri açık. Canlıya geçmeden önce test projesinde sunucu yetkilerini ve veri erişim kurallarını kontrol et.

## İkinci paket · Oturumlar ve bulut yedeği

- Ayarlar → Hesap güvenliği, en fazla 50 oturum kaydını gösterir. Platform tahminidir. Aynı cihazda birden çok oturum bulunabilir. Oturum satırı tek başına etkinlik kanıtı değildir. IP, oturum kimliği ve ham tarayıcı bilgisi istemciye dönmez.
- Doğrulama uygulaması kurulumu için sunucunun oturum listesini başarıyla döndürmesi gerekir. QR kurulumu, altı haneli TOTP, iptal ve doğrulanmış oturumda kaldırma akışları hazır. QR ve kodlar uygulama yedeğine yazılmaz.
- backend/security20.sql canlıya uygulanmadı. Önce izole Supabase projesinde release999.sql içindeki hp_sync999 şemasını, mevcut sahiplik ilkesini, auth.sessions sütunlarını ve fonksiyon yetkilerini doğrula. hp20_private şemasını Data API dışında tut. Fonksiyonları oluşturacak rolün auth tablolarına okuma yetkisi olmalı.
- SQL, hp_sync999 ve hp20_sessions erişimini kullanıcıya ait, silinmemiş oturuma bağlar. Doğrulanmış faktör varsa aal2 gerekir. Bu koruma mesajlar, profil, hesap silme veya tüm giriş işlemlerine uygulanmaz. Diğer istemciler ikinci adımı desteklemiyorsa yedek erişimi kesilebilir. Kayıp doğrulayıcı için kurtarma tasarlanmadan kullanıcıya açma.
- Yerel node tests/security20.cjs testi örnek auth şemasıyla sahiplik, anonim erişim, iptal, süre ve ikinci adımı sınar. tests/mobile20.py temsili yanıtlar kullanır. Gerçek QR taraması, sunucunun kod kabulü ve cihazlar arası oturum testi bekliyor.
