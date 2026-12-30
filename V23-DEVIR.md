# Hobidaş Pusulam 23.1.0 · 30 Aralık 2026

Web sürümü mobil Beta 3 ile aynı saatlik tahmin kartını, favori mera kısayollarını, stok filtrelerini ve ürün karşılaştırmasını kullanır.
Telefon uygulamalarının dalı mobile-v1 olarak kaldı. PWA kimliği, yedek anahtarları, hesap servisleri ve Supabase şeması değişmedi.

- Deniz kayıtları koordinat başına en yeni geçerli satırdan alınır. Tahmin saati seçimi av planını değiştirmez.
- Günlük İngilizce ipucu yalnızca çevirisi ve dersi bulunan kayıtlardan seçilir.
- Tarayıcı denemeleri Türkçe 390 ve İngilizce 320 piksel genişliğinde örnek hava verisiyle yapıldı. Saat değiştirme, meralar haritası, üç model karşılaştırma ve ürün seçimi geçti.
- Önceki kayıtları korumak için tarayıcı verilerini temizleme. Uygulamayı kapatıp bağlantı varken tekrar aç.
- Mobil imzalama, uzaktan bildirim ve gerçek cihaz testleri ayrı yürütülür. Ürün görselleri ve kaynak erişiminde önceki sınırlamalar sürer.

## Hobidaş Pusula 23.0.0 · 25 Aralık 2026

Son planlı web sürümü. Mobil ürün sürümü 1.0.0 olarak ayrı dalda geliştirilecek. Mevcut web oturumları ve Supabase şeması değişmez.

Ayarlar → Yedekleme → Hesap yedeği içinde cihaz özeti ve karşılaştırma. Karşılaştırma yalnızca okur. Sayılar eşitken içerik değişmişse farklı gösterir. Veriler yalnızca kullanıcının mevcut açık yedekleme adımlarıyla gönderilir. Aynı hesapla giriş ve yedek karşılaştırması tamamlanmadan eski uygulamayı veya tarayıcı verisini silme.

Yerel JSON özel konumlar içerebilir. Kapaklar, GPS rotaları ve fotoğraflar bu dosyada yok. Rotalar saha araçlarından ayrı aktarılır. Fotoğraf önizlemeleri için isteğe bağlı bulut seçeneği mevcut. Yerel geri yükleme eşleşen alanların yerine yazar.

- Türkçe ve İngilizce izole Chromium ile mobil görünüm, hikâye, yorum, harita, ayarlar kontrol edildi. Yedek, oturum ve çakışma testleri sahte servisle yürütüldü.
- 25 Aralık 00 UTC Copernicus 6933 fiziksel ve 805 biyoloji kaydı. NOAA yedeği 68 istasyon, en yeni 07.30 UTC. İstasyon verisi 2 saati geçince kullanılmaz. Yeniden bağlanınca sonraki sorguda veri yenilenir. Her planlı çalışmanın sürekliliği doğrulanmadı.
- Tamamlanmayanlar arasında 365 ürün görselinin kullanım izinleri, dip doğrulaması, tüm çeviriler, gerçek av ve tür doğruluğu, mobil OAuth, cihaz listesi ve ikinci faktörün canlı doğrulaması var. Mağaza başvurusu yapılmadı.
