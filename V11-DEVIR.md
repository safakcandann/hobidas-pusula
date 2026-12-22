# Hobidaş Pusula 11.0.0 · Yayın adayı

18 Aralık 2026 · Başlangıç sürümü 10.1.5. Tek güncelleme olarak hazırlanıyor. Ana dala henüz birleştirilmemeli.

## Paket içeriği

- Meralar ekranında seçili ad, ardından harita, çekme alanı ve bölüm düğmeleri gelir. Mağazalar ve günlük aktarımı haritanın altındadır. Haritadaki kaydırmayı Leaflet yönetir.
- Tahmin ve Mera bilgisi düğmeleri sayfayı ilgili bölüme kaydırır. Harita düğmesi en başa döner. Seçilen noktaya özel zemin, erişim, otopark, ışık, derinlik ve notlar bu cihazda saklanır. Bu notlar herkese açık yorum veya bulut yedeği değildir.
- Bugün ve Yarın kartlarında iki saatlik koşul puanı, 35 km içinde en fazla altı konum, kamış ve yem eşleşmesi bulunur. Puan yakalama olasılığı değildir.
- Aylık sezon takvimi, yedi deniz türü için boy sınırı ve kalkanın yasak dönemi gösterilir. Bölgeye özgü tüm yasaklar uygulanmaz. Kaynaklar aşağıdadır.
- Üye olmadan canlı av, av başlangıç saatlerine göre dağılım ve kişisel rekor eklendi. Takımlar, arkadaşlar, sohbet, lig ve koşul bildirimleri önceki sürümden gelir.
- Menü ve alt çubuk ikonları, Çantam, Ayarlar, Topluluk tanıtımı, kamera kadrajı, gece renkleri ve bazı İngilizce metinler güncellendi.
- Hava istekleri, basınç geçmişi ve gün doğumu hesapları tek modülde toplandı. İki farklı modülün canlı av ekranı işlevini değiştirmesi kaldırıldı.

## Yayından önce

- 1.778 ürünün 1.409 fotoğraf bağlantısı var. Kalan 369 ürünü model ve kullanım izni açısından doğrula. Bağlantı sayısı erişilebilirlik garantisi vermez.
- Kaynaklı ürün teknik verileri, kıyı tipi, derinlik ve bölgesel yasak kapsamını tamamla. Deniz boy sınırları için yürürlük kontrolü yap.
- Gizlilik taslağında yurt dışı aktarım dayanağını doğrula. Onaylı aktarım mekanizması henüz bildirilmedi.
- Canlı Open-Meteo üzerinden Météo-France verisi ile doğrudan Copernicus Marine dosya aktarımı farklıdır. İkinci yöntem için hesap ve zamanlayıcı gerekiyor. METAR servisinin kurulumu da bekliyor.
- Ortak av geçmişi, tüm ekranlarda İngilizce, gerçek cihazlarda iOS ve Android pil, izinler, yükseltme ve bildirim kontrolleri ile mağaza paketleri ve imzalama açık kalıyor.
- V10 veritabanı kurulumu canlıda tamamlandı. SQL dosyalarını tekrar uygulama. Bu pakette yeni veritabanı işlemi yok.

## Kaynaklar

- [6/2 sayılı Tebliğ, 2024/21](https://sanliurfa.tarimorman.gov.tr/Sayfalar/Detay.aspx?Liste=Duyuru&OgeId=518)
- [Değişiklik duyurusu](https://www.tarimorman.gov.tr/HHGM/Haber/267/)
- [Birleştirilmiş metin, deniz avcılığı çizelgesi](https://hukukegitim.com/mevzuat/teblig/6-2-numarali-amator-amacli-su-urunleri-avciliginin-duzenlenmesi-hakkinda-teblig-teblig-no)

## 18 Aralık 2026 · İkinci çalışma

- Katalogdaki 1.778 kaydın 1.409 bağlantısı var. Yeni fotoğraf eklenmedi. [369 açık kayıt](backend/photo-review11.jsonl) içinde 290 ürün ortak adres kullanıyor, 12 üründe adres yok. Kalan 67 adres tekil. Tekil adres de kullanım izni sağlamıyor. [Commons örneğinde](https://commons.wikimedia.org/wiki/File:Щука_и_Rapala_Original_Floater.jpg) varyant kodu yok. Her ürün için tam model, fotoğraf kaynağı ve lisans veya yazılı izin gerekli. Tüm satırların hak incelemesi tamamlanmadı.
- Çanta kaynaklarında [Original Floating](https://www.rapala.com/us_en/original-floating), [CountDown](https://www.rapala.com/us_en/countdown?childSku=us-CD07S) ve [X-Rap CountDown](https://www.rapala.com/us_en/x-rap-countdown) için 15 kodun ABD iğne sayısı ve numarası gösteriliyor. Yerel paket ve diğer teknik özellikler ayrıca doğrulanmalı.
- Meralar sırası korundu. Takvimin altında Galata için il denetimi ve Sakarya’daki dört iç su için 2026 arşiv duyurusu var. Nokta erişimi ve derinlik bilinmiyor. Tatlı su kartlarında deniz boy sınırları gizlendi.
- İngilizce kapsamına çevre fotoğrafları, istasyon, deniz modeli, veri kontrolü, ürün kaynakları ve ortak av geçmişi eklendi. Kalan ekranlar açık.
- Özel sohbet → ataç → Ortak av geçmişi. Yüklenmiş mesajlardaki geçmiş, kabul edilmiş davetler listelenir. Gizlenen, silinen ve düzenlenen mesajlar dışarıda kalır. Önceki davetler için eski mesajları yükle. Gerçekleşme işareti hesaba ve sohbete göre yalnız cihazda tutulur. İki taraflı sonuç eşitlemesi yok.
- Linux deneme sunucusu için [cron örneği](backend/refresh11.cron) her saat 07 ve 37. dakikada çalışır. Kurulmadı. V10.md bağımlılıkları ve sunucuda korunan /etc/hobidas/feeds.env gerekli. COPERNICUSMARINE_SERVICE_USERNAME, COPERNICUSMARINE_SERVICE_PASSWORD, HP_PYTHON (sanal ortam Python yolu), HP_CONDITIONS_TARGET (uygulama dışında mevcut deneme dizininde mutlak conditions10.json yolu) tanımla. Gizli bilgileri repoya koyma. İlk kontrol için aynı ortamda sh backend/refresh11.sh çalıştır. Güncel UTC günü varsa model indirilmez. Başarısız kaynakta geçerli önceki veri korunur, kısmi güncelleme hata kodu döndürür. Otomatik yayın yok.
- METAR için sh backend/prepare-metar11.sh /tmp/hp11-stage yeni hp-stations10 klasörü hazırlar. Deneme projesinde kimlik doğrulama ayarı ve tarayıcı apikey isteği birlikte kontrol edilmeli. GET, OPTIONS, 503 ve veri tazeliğini doğrula. Henüz dağıtılmadı. SQL çalıştırma.
- Yerel kontroller geçti. node tests/continue11.cjs, node tests/feeds10.mjs ve python tests/refresh11.py. Boş model yanıtı testi beklenen ValueError kaydını üretir. Gerçek hesap, cihaz, dış servis, hukuki inceleme ve mağaza işleri bekliyor.

## 21 Aralık 2026 · Sürüm devamı

V11 tarihsel kayıttır. V13 sonrası çalışma ve güncel fotoğraf listesi için [V14 devir notuna](V14-DEVIR.md) bak.
