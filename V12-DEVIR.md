# Hobidaş Pusula 12.0.0 · 19 Aralık 2026

Tek web paketi, V11 ana dalı 6f4cc25 üzerine hazırlandı. Bu dal canlı yayın değildir. Canlı Supabase ve mağazalar değişmedi.

## Kullanım

- Ana sayfadaki üç düğme akıllı çantayı, kişisel av hareketlerini ve düğüm derslerini açar.
- Akıllı çanta gerçek koşul verisi varsa hedef türe göre kamış ve yem eşleştirir. Silikon gövde ile jighead gramlarını ayrı gir. Klips payını kontrol et. Makine, ip ve lider seçiminde kapasite ve çeker otomatik doğrulanmaz. Son takım mera ve tür bazında cihazda kalır.
- Harita, Meralar bölümündeki av sonuçlarını 7, 30, 90 veya 365 günlük iki ardışık dönemde karşılaştırır. Büyük daire daha fazla balık gösterir. Turuncu önceki kayıtlı döneme göre artışı gösterir. Av süresi ve katılım değişebilir. Veri kişisel kayıtlardan gelir. Canlı sürü konumu veya topluluk yoğunluğu değildir.
- Meralarda seçili ad ve harita yukarıda kalır. Kıyı ve çevre bölümünde saha notları, su türüne göre yakın noktalar ve mevsim bilgisi bulunur. Kayıtlı GDW baraj ortalaması kıyı derinliği değildir. Deniz modeli EMODnet verisi varsa gösterilir. 810 noktanın tamamında kart vardır, 794 keşif noktasıdır. 759 noktada kaynak bağlantısı var. Tüm erişim ve zemin bilgileri doğrulanmadı.
- Çevre sorgusu sadece düğmeye basınca, genel meranın koordinatını Overpass’a iletir. © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright). Otopark, tuvalet, içme suyu ve sığınak için 750 m içinde kayıt arar. Kayıt yokluğu tesis yokluğunu göstermez.
- Mera puanı ve yorum cihazda saklanır. Genel mera için topluluk taslağı arkadaş görünürlüğüyle açılır. Gönderim kullanıcıya aittir. Puanlar merkezi olarak toplanmaz.
- Palomar, Improved Clinch, Uni, Double Uni, Alberto ve FG için dört aşamalı hareketli çizimler eklendi. Video bağlantıları korundu. Şemalar temsili.
- GPS 90 saniyeyi aşan ölçümleri reddeder. Hassas izleme, son 12 saniyeden en fazla 30 m belirsizlikli ölçümde erken durur. Seçili merayı otomatik değiştirmez. Hassasiyet cihaz ve ortamla sınırlıdır.
- Desteklenen cihazda oturum açıldığında bildirim kartı bir kez gösterilir. Sistem iznini yalnız düğme ister. Kayıtlı tercih varsa girişte ve ağ döndüğünde abonelik yenilenir. Çıkışta cihaz aboneliği kapanır. Kullanıcı kapatırsa veya işletim sistemi izni geri alırsa uygulama bunu aşmaz.

## Katalog

Katalogda 1.778 kayıt, 1.409 eski bağlantı ve iki markasız aksesuar örneği var. 367 kayıt görselsiz. V11 inceleme listesi tarihsel kayıttır. Yeni örnekler model doğrulaması sayılmaz.

- [Kafa lambası, Evan-Amos](https://commons.wikimedia.org/wiki/File:LED-headlamp.jpg) · public domain.
- [Uzun burunlu pense, Dori](https://commons.wikimedia.org/wiki/File:Needle_nose_pliers.jpg) · public domain.

Eksik ürünü seçerek cihaza özel fotoğraf ekleyebilir veya silebilirsin. IndexedDB küçük görselleri cihazda tutar. Yedek kapsamına girmez. Kişisel görseller genel listeye aktarılmaz.

## Veri güncelleme

- [NOAA Aviation Weather](https://aviationweather.gov/api/data/metar?bbox=35,25,43,45&format=json) sorgusundan 19 Aralık 2026 tarihinde 58 geçerli istasyon alındı. 37 kayıt LT kodlu. Anlık dosya iki saat sonra geçerliliğini kaybeder. Uygulama en fazla 60 km mesafeyi kabul eder.
- conditions12.yml yalnız main üzerinde çalışır. Saatin 12. ve 42. dakikalarında güncelleme planlanır. GitHub Actions izinleri ve zamanlama doğrulanmalıdır. Sonuç sadece conditions-v12 veri dalına yazılır. Bu dal henüz oluşturulmadı. Üretimde ilk başarılı çalışmadan önce yeni veri adresi 404 dönebilir. Yerel dosya ve varsa METAR servisi korunur.
- COPERNICUSMARINE_SERVICE_USERNAME ve COPERNICUSMARINE_SERVICE_PASSWORD sırları olmadan yalnız METAR çalışır. Marine koşulu için günlük sıcaklık, tuzluluk ve akıntı katmanları gerekir. 36 saat ve 10 km sınırı korunur. Generated using E.U. Copernicus Marine Service Information. [Ürün kılavuzu](https://documentation.marine.copernicus.eu/PUM/CMEMS-GLO-PUM-001-024.pdf).
- Doğrudan Copernicus hesabı, METAR Edge kurulumu, gerçek telefon bildirimleri, arka plan tüketimi, KVKK ve mağaza paketleri doğrulanmadı.

## Kontroller

Node ile tests/release.test.cjs, tests/v10-data.cjs, tests/tidal12.cjs, tests/push12.cjs, tests/continue11.cjs, tests/services-v10.cjs ve tests/feeds10.mjs çalıştırılır. Python ile tests/refresh11.py, tests/mobile12.py ve tests/mobile-v10.py çalıştırılır. Mobil testler TEST_CHROME ve TEST_ASSETS kullanır. İkincisinde leaflet.js, leaflet.css ve supa.js bulunmalıdır. Chromium testi 390 × 844 sanal ekranda dış servisler engellenerek yapılır. Sistem bildirimi, gerçek cihaz ve canlı harita döşemeleri bu kapsamda değildir.

## Copernicus kapsamı · 19 Aralık 2026

- Seçili mera ve harita üstte kalır. Copernicus paneli açılınca paket verisini gösterir. Güncel seri gelirse grafiği yeniler. Kişisel konumlar bu panele gönderilmez.
- 810 koordinat için [DEM GLO-90](https://open-meteo.com/en/docs/elevation-api) yüzey yüksekliği ve 6–12 Aralık [ERA5](https://open-meteo.com/en/docs/historical-weather-api) geçmişi kaydedildi. 5.670 günlük satırda en düşük ve yüksek hava sıcaklığı, yağış, en yüksek rüzgâr hızı, hâkim yön ve güneş enerjisi var. Panel yedi gün gecikmeli haftayı sorgular.
- 19 Aralık 04.00 TSİ [deniz modeli](https://open-meteo.com/en/docs/marine-weather-api) arşivinde 101 meranın 97'sinde 13 alan dolu. Karamürsel ve İğneada'da yüzey sıcaklığı, akıntı hızı, yönü ve seviye var. Değirmendere ile İzmit Körfezi için değer gelmedi. Model noktası uzaklığı kıyı hassasiyetini sınırlar.
- Sakarya ve Dicle için 19–25 Aralık [GloFAS](https://open-meteo.com/en/docs/flood-api) debi tahminleri eklendi. 700 baraj ve 7 göle deniz verisi atanmadı. Su sıcaklığı, doluluk ve derinlik için ayrıca yerel kaynak gerekir.
- Kaynak ve sütun bilgileri copernicus12.json içinde. Arşiv verileri tarihli gösterilir. Rakım su derinliğini göstermez. Model değerleri saha ölçümü yerine kullanılamaz.
- GitHub depo sırları boştu. Doğrudan Marine için yukarıdaki iki sır ve ana dalda çalışan iş akışı gerekir. Akıntı yönü hesabı eklendi. Hesapla indirme ve zamanlı çalışma doğrulanmadı. Open-Meteo bağlantısı ayrı çalışır.
- Veri eşleşmesi, eksik alanlar, tahmin, önbellek ve çevrimdışı mobil Chromium kontrolleri geçti. Fiziksel cihaz testi yapılmadı.
