# Hobidaş Pusula 18.0.0 · 23 Aralık 2026

V17 web sürümü üzerine hazırlandı. Üyelik sistemi, kullanıcı kimlikleri, parolalar, mesajlar ve profil tabloları değiştirilmedi. Google ve Apple bağlantıları V19 kapsamındadır.

## Telefon değiştirirken

1. Eski cihazda aynı hesapla oturum aç. Ayarlar → Yedekleme ve eşitleme bölümünden yerel verileri ve fotoğraf arşivini indir. Dosyalar özel konum içerebilir.
2. Hesap yedeğini aç. Hesap adresini ve Karşılaştır sonucunu kontrol et. Eski ve yeni telefonların ikisinde de V18 kullan.
3. Geniş yedeği seç. Görseller için fotoğraf seçeneğini ayrıca işaretle. Buluta gönder ve başarı mesajından sonra tekrar karşılaştır.
4. Yeni cihazda aynı hesaba gir. Önce karşılaştır. Aynı seçenekleri işaretle ve Buluttan al düğmesini kullan. Dolu bir cihazda seçili alanlar değişebilir.
5. Kayıtları ve görselleri doğrula. Otomatik yüklemeyi yalnız kullanacağın cihazda etkinleştir. Eski cihazı doğrulama bitmeden temizleme.

## Kapsam ve sınırlar

- Mevcut hp_sync999 kaydında V17'nin üç alanı korunur. backup18 alanında hesap, istemci zamanı ve seçilen ek veriler saklanır. Şema, sunucu anahtarları ve RLS değişmedi.
- Temel yedek ekipman, av günlüğü ve tür seanslarını taşır. Geniş kapsam kişisel meralar, favoriler, saha notları, hazırlık listeleri, geçmiş avlar, takımlar, ölçümler, barkodlar ve fiyatları ekler.
- Devam eden av, cihaz teması, profil kapak görseli, oturum ve bildirim anahtarları geniş yedeğe eklenmez.
- Fotoğraf seçimi sadece o işlem için geçerlidir. Yalnız eksik anahtarlar eklenir. Aynı anahtardaki değişmiş fotoğraf diğer kopyayı ezmez. Orijinalleri ayrıca sakla.
- Büyük yükler 9.400.000 bayttan sonra istemcide durdurulur. Gerçek altyapı daha küçük sınır uygulayabilir. Fotoğrafları ayrı arşivlemek mümkündür.
- Tek bulut sürümü vardır. Otomatik yükleme tek yönlüdür. Eski uygulamalar ek alanları tanımadığı için V17 ile tekrar buluta yazma.
- Çıkış yerel kayıtları silmez. Başka hesaba yanlış yedeklemeyi engellemek için bağlı tarayıcı profili kontrol edilir. Ortak cihazda ayrı tarayıcı profili kullan.
- Eşzamanlı değişiklikte otomatik gönderim durur. Geri yüklemeden önce yerel kopya indirmesi başlatılır. Arşivlerin kaydedildiğini kontrol et.

## Testler

İzole Chromium testinde temsili hesaplarla onay, sürüm çakışması, hesap değişimi, fotoğraf, kişisel mera, eski yedek ve eksik veri senaryoları denendi. Canlı hesaplara yedek yazılmadı. Fiziksel cihazlar, gerçek hesaplar ve yurt dışı veri aktarımı için hukuki inceleme bekliyor.
