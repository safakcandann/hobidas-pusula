# Hobidaş Pusula 16.0.0 · 22 Aralık 2026

V15 tabanı ed7e327682281eca452db63a8257c016aa727f98. Geliştirme dalı v16-development. Canlı yayın, Supabase değişikliği ve mağaza gönderimi yapılmadı.

## Kullanım

- Ana ekranda yer, saat, tür ve yem önde. Renk, teknik ve çanta durumunu Av planım altında aç. Tercihlerden tur, kısayollar ve kırmızı ışık yönetilir.
- Meralarda ad ve harita üstte. Harita büyütülebilir. 24 saat ekranında tür seç, saati değiştir, 50 km içindeki en yakın 5 uygun genel merayla karşılaştır.
- Saatlik puan, tür uyum tahmini. Balık sürüsü ölçümü veya yakalama yüzdesi değildir. Riskli saatte öneri kapanır. Eksik saatler doldurulmaz.
- Hava ve su ayrıntılarında berraklık, ölçülen derinlik ve tatlı suda cetvel okuması cihaza kaydedilir. Son gözlem bir öncekini değiştirir. Berraklık ilk saat için 6 saatten gençse kullanılır. Resmî baraj doluluğu gösterilmez.
- Atış yönünü girerek yanal rüzgârı ve denizde model akıntısını karşılaştır. Kişisel yem geçmişi en az iki av ve toplam 60 dakika ister.
- Çanta hesaplayıcısı atış ağırlığı, denge ve yaklaşık misina kapasitesini hesaplar. Bakım hatırlatması çantada görünür. Son 50 birim fiyat elle girilir. Su ve ekipman kayıtları yerel JSON yedeğine dahildir.
- Kişisel mera konumu seçili sohbet taslağına eklenir. Kullanıcı göndermeden iletilmez. Ortak albüm geçmiş kabul edilmiş davete fotoğraf yanıtlarından en fazla 24 tanesini yükler.
- Haftanın avı yüklenmiş etiketli beyanlardan son 7 gündeki en yüksek adedi gösterir. Rozetler kişiseldir.
- Arka planda GPS takibi durur. Bildirim izni kullanıcının tercihine bağlıdır. Etkin abonelik uygulamaya dönüşte en sık 30 dakikada bir tekrar kontrol edilir.

## Doğrulama ve kalan işler

- Sürüm testi 66 JS ve 91 önbellek girdisini kontrol etti. Chromium mobil benzetiminde Türkçe 390 ve İngilizce 320 piksel genişliklerde V16 akışı geçti. Hava ve konum girdileri test verisiydi. Harita döşemeleri ve gerçek ağ bu testin dışında.
- Katalog 1.778 ürün, 1.413 görsel bağlantısı, 365 açık kayıt içeriyor. Bağlantı sayısı lisans doğrulaması değildir. Yeni lisanslı eşleşme yok. Çantada fotoğraf CSV dışa aktarımına marka, görsel adresi, hak sahibi, lisans ve izin adresi eklendi.
- backend/photo-review14.jsonl içinde önce Fujin 47, Major Craft 46, Daiwa 45, Ryuji 36 ve Shimano 24 incelenebilir. Ürün kimliği, varyant ve dağıtım izni ayrı doğrulanmalı.
- conditions-v12 dalında inceleme anında 64 METAR kaydı ve 6.933 deniz modeli noktası vardı. 810 meranın tamamı için yerinde ölçüm anlamına gelmez. Zamanlayıcı main üzerinde saat başına iki çalıştırma planlıyor. Başarı sürekliliği doğrulanmadı.
- Biyoloji katmanı dosyada yoktu. Klorofil, oksijen ve ışık zayıflaması için sonraki görev kaydı ve veri birimleri kontrol edilmeli. Resmî baraj seviyeleri ve her mera için doğrulanmış derinlik kaynağı eksik.
- İngilizce beta. Yeni plan için 34 tür, 42 takım adı ve 62 kullanım açıklaması çevrildi. Eski eğitimler, bazı puan açıklamaları ve topluluk metinleri kısmen Türkçe.
- İki gerçek hesapla albüm, engelleme, silinen mesaj ve etkinlik filtreleri denenmeli. Fiziksel cihaz, hukuki inceleme ve mağaza işleri MAGAZA-V16.md içinde.
