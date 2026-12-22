# Hobidaş Pusula 14.0.0 · 21 Aralık 2026

V13 ana dalı c43d7a8 üzerine geliştirme paketi. Canlı Supabase, mağaza veya üretim değişikliği yok.

## Sade görünüm

- Seçili mera adı ve harita önce gelir. Mera bul ve Harita araçları ayrı açılır.
- Tahminde puan, hedef ve uygun saat önceliklidir. Risk uyarısı görünür kalır. Eksik veride puan verilmez.
- Hava ve su ayrıntıları altında Copernicus, METAR ve kıyı profili açılır. Open-Meteo verisi yeterliyse 72 saatin 6 saat aralıklı değişimi görünür.
- Av hareketinde sayı veya saatlik verim seçilir. Kayıtlar canlı sürü takibi değildir. Kişisel yem karşılaştırması aynı mera ve türde son 365 günü kullanır. Her yem için en az iki süreli av ve 60 dakika gerekir. Sıfır av dahildir.
- Çanta maliyeti filtredeki adetleri ve cihazda tutulan birim fiyatları kullanır. Fiyatlar eksikse sonuç kısmi görünür.

## Fotoğraflar

1778 kayıtta 1413 fotoğraf bağlantısı var. Bu toplam dört markasız örnek içerir. Eski bağlantıların güncel erişimi ve lisansları topluca doğrulanmadı.

- [Sahte kutusu](https://commons.wikimedia.org/wiki/File:Tacklebox2.JPG) · Old Pal PF-3300 · Brendenhows · kamu malı
- [Balık ölçüm matı](https://commons.wikimedia.org/wiki/File:Yellowfin_bream_on_a_fish_measuring_mat.jpg) · JaredMcKenzie · CC0 1.0

backend/photo-review14.jsonl içinde 357 kaynak bağlantılı, 8 kaynaksız eksik ürün var. Liste sayfası tek başına model veya lisans kanıtı sayılmaz.

Çantam → Ekipman ekle → Fotoğraflarımı toplu ekle bölümünde CSV indirilebilir. Kişisel fotoğrafı doğru ürün koduyla adlandır. JPG, PNG veya WebP dosyaları 12 MiB sınırıyla işlenir. Önizleme yalnız cihazda kalır. Çakışan eski ölçü kayıtları silinmez ve otomatik atanmaz.

## Kontroller ve sınırlar

- Mobil Chromium 390×844, sanal konum, Türkçe ve İngilizce akış, 810 mera kartı, profil, değerlendirme, altı düğüm, toplu ve tekli fotoğraf kontrol edildi. Puan ve risk testleri örnek veri kullanır.
- NOAA METAR ve fiziksel Marine akışı korunur. İsteğe bağlı GLOBAL_ANALYSISFORECAST_BGC_001_028 yüzey katmanları klorofil, oksijen ve ışık zayıflaması getirir. En fazla 20 km, 36 saat ve 0,25° model çözünürlüğü geçerlidir. İç sularda kullanılmaz. Modelden yerel görüş mesafesi çıkarılmaz.
- Yenileme hata senaryoları yerel testlerle kontrol edildi. Yeni biyokimya katmanı gerçek servisle denenmedi. Ana dal iş akışında ilk geçerli örnek ve birimler doğrulanmalı.
- Kaynak bekleyenler arasında yerel dip yapısı, baraj seviyeleri, gerçek göç ve yeni ürün görselleri var. Barkod eşleştirmesi, tüm ekranlarda İngilizce, düğümlerin tam geometrisi, hesaplar arası saha denemesi, fiziksel GPS, bildirim ve pil testi açık. Hukuki inceleme ve mağaza işlemleri yapılmadı.

## 14.0.1 · Kişisel meralar

- Meralar → Meralarım üzerinden yeni nokta oluştur, kaydı ara veya düzenle. Haritaya dokunarak işaret bırak ve sürükleyerek düzelt.
- GPS hassasiyeti metre cinsinden gösterilir. 50 metreyi aşarsa uyarı çıkar. 90 saniyeyi aşan konumlar kabul edilmez.
- Koordinat girişinde nokta ve virgül desteklenir. Aynı su türünde 5 metreden yakın ikinci kayıt engellenir.
- Düzenleme kayıt kimliğini korur. Eski avlar ve saha notları aynı kimliğe bağlı kalır. Farklı bir av yeri için yeni kayıt oluştur.
- Kişisel meralar cihazda tutulur ve mevcut yedeklemeye dahildir. Harita ve tahmin servisleri konum verisi kullanır.
