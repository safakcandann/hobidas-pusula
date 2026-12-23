# Hobidaş Pusula 22.0.0 · 24 Aralık 2026

V21 saha araçları ve V22 görünüm seçenekleri tek GitHub Pages paketi. V20 istemcisi dahildir. Supabase şeması ve mağazalar değişmez.

## Kullanım

- Ana sayfa → Saha araçları. Son 30 tamamlanmış av, favorilerde balık alınan av sayısı, av modu, ölçüm, kroki ve rota arşivi.
- Av modu → GPS başlat. İzin ve onay gerekir. En fazla 3.000 nokta, en fazla 50 m konum belirsizliği. Asgari örnek aralığı 5 saniye, düşük güçte 30 saniye. Tarayıcı arka planda takibi kesebilir. Sayfadan çıkışta takip durur. Çizgi noktaları birleştirir ve aradaki gerçek güzergâh bilinmez. Silme ve GeoJSON indirme cihazdaki rotalardan yapılır. Paylaşılan tarayıcıda rotalar diğer kişilere de görünür.
- Boy ölçümünde referans uzunluğu girilir. Fotoğrafta önce referans, sonra balık uçları seçilir. Sonuç yaklaşık değerdir.
- Mera krokisi katalog koordinatlarından çizilir. Harita döşemeleri indirilmez. İlk çevrimdışı kullanımdan önce uygulama çevrimiçi yüklenmelidir.
- Ayarlar veya Saha araçları → Saha modu ve bildirimler. Sade görünüm, renk, hareket, dokunsal geri bildirim ve düşük güç tercihleri bu cihaz içindir.
- Favori tahminlerinde sonraki üç saat için en az 8 km/sa rüzgâr veya 0,3 m dalga değişimi ile bakım hatırlatmaları isteğe bağlıdır. Açık uygulamada son kayıtlı tahminler kullanılır. Arka planda yeni tahmin çekilmez. Takvim uyarıları yeni indirilen ICS dosyasını içe aktaran takvim uygulamasına bağlıdır. Sessiz saatlerde web bildirimi sessiz istenir, teslimat engellenmez.
- Diğer oturumları kapatma, onaylı av geçmişi birleştirme ve çevrimdışı yükleme kuyruğu V20'den gelir. Oturum listesi ve TOTP canlı sunucu kurulumu bekliyor. backend/security20.sql otomatik çalışmaz. Kurtarma tasarımı ve ayrı test projesi doğrulaması bekleniyor.

## Kontroller

Yerel Chromium simülasyonu ve JS kontrolleri. Gerçek telefon, arka plan GPS, gerçek Google oturumu, cihaz bildirimi ve saat uygulaması test edilmedi. Mobil mağaza paketi oluşturulmadı.
