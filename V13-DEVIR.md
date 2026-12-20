# Hobidaş Pusula 13.0.0 · 20 Aralık 2026

V12 üretim sürümü 6755291 üzerine web güncellemesi. Supabase şema değişikliği ve mağaza dağıtımı içermez.

## Kullanım ve sınırlar

- Ana kartta uygun iki saat varsa Av planım bölümünü aç. Çanta eşleşmesi silikon ve jighead ağırlıklarını birleştirir. Koşul puanı yakalama ihtimali değildir. Saatlik verim aynı merada aynı türün son 90 gündeki süreli, sıfır av dahil kayıtlarına dayanır. Bugün kartının evet/hayır yanıtları süreli verime katılmaz.
- Gece düğmesi ekranı koyulaştırır. Normal düğmesi önceki tema tercihine döner. Meralar ekranında seçili isim ve harita önce gelir.
- Harita katmanlarında seçili noktanın rüzgâr, dalga veya akıntı gidiş yönünü seç. Tek ok bölgesel akış alanı göstermez. Model yoksa ok çizilmez.
- Mera bilgisi altında Kıyı profili ve su bölümünde 10, 25, 50 ve 100 metre için kendi ölçümlerini kaydet. Cihaz her meranın son profilini saklar. EMODnet sorgusu genel deniz meralarında 150, 300 ve 600 metreyi örnekler. Model çözünürlüğü kıyıda sınırlıdır. Seyir için kullanma. Δ24 h için aynı modelde iki saat damgası gerekir.
- Av hareketi ekranı kişisel kayıtları ve paylaşılan avları ayrı gösterir. Mera değerlendirmesi bölümünden puan veya süreli av paylaşım taslağı oluştur. Kullanıcı gönderirse mevcut gönderi tablosundan okunur. Varsayılan görünürlük arkadaşlar. İlk satırdaki #PusulaPuan veya #PusulaAv etiketi değişirse kayıt özet dışı kalabilir. Harita erişilebilen son 200 etiketli gönderiyi tarar. Mera özeti aynı sınırı seçili bölgeye uygular. Kişi başına son puan sayılır. Aynı kullanıcı, gün, mera, tür, süre ve sayıda iki av tek kayıt sayılır. Canlı sürü takibi yapılmaz.
- Altı düğümde hız, büyütme ve İngilizce adımlar var. Dört derste üç boyutlu örnek sarım döndürülebilir. Tam düğüm geometrisi için kaynak videoları gerekir.
- Katalogdaki 1778 ürünün 1411 tanesinde fotoğraf bağlantısı var. Eksik fotoğraf filtresi cihazdaki kişisel eklemeleri saymaz. backend/photo-review13.jsonl dosyasında 357 kaynak bağlantılı ve 10 kaynaksız ürün var. Kaynak sayfası kullanım iznini kanıtlamaz.

## Kontroller ve açık işler

- Mobil Chromium 390×844, sanal GPS ve kamera, çevrimdışı arayüz, 810 mera, altı ders, profil kaydı, ekipman, puanlama ve sürüm önbelleği kontrol edildi. İngilizce tüm ekranlarda tamamlanmadı.
- METAR için conditions-v12 dalı korunur. İncelenen dosyada 64 istasyon ve sıfır doğrudan Marine kaydı vardı. V12-DEVIR.md içindeki iki Marine sırrı ve başarılı yenileme doğrulanmalı. Open-Meteo üzerinden alınan seriler ayrı gösterilir.
- Eksik yerel zemin, berraklık, oksijen, klorofil, baraj seviyesi, tür göçü ve kıyı derinlikleri sahaya özel kaynak bekliyor. Hesaplar arası gerçek gönderi testi, fiziksel iOS/Android GPS, bildirim, enerji tüketimi, KVKK incelemesi ve mağaza paketleri açık. Önceki sürümün erişim ve veri sınırlamaları sürüyor.
