# Hobidaş Pusula 15.0.0 · 22 Aralık 2026

Geliştirme paketi V14.0.1 (5e9c2b2) üzerine kuruldu. Üretime veya mağazalara dağıtım ve canlı Supabase değişikliği yok.

## Kullanım

- Konum beklerken tek seçim alanı var. Ana ekranın 390 × 844 denemesinde sayfa yüksekliği 1863 pikselden 1313 piksele indi.
- Meralar ekranında ad ve harita önde. Yıldızdan katalog favorilerine ulaşılır. Mağaza dizini harita araçlarına taşındı.
- Meralarım bölümü kesme işaretli adları kabul eder. Bölgeyi seçebilir, zemin, derinlik, ışık, erişim ve otopark ekleyebilirsin. Bölgesiz kıyı otomatik Marmara sayılmaz. Kıyı defterindeki ayrıntılı kayıtlar varsa öncelik onlarda.
- Mera bilgisi → Saha notlarım → Mera albümüm. Albümde ve çantada 480 piksele kadar cihaz içi önizlemeler saklanır. Orijinalleri koru. Mera silinirse o kimlikteki saha kayıtları otomatik silinmez.
- Akıllı çantada hazırlık listesi gün ve meraya bağlıdır. Katalogda genel arama ve yerel barkod eşleştirmesi var. EAN-8, UPC-A, EAN-13 ve GTIN-14 doğrulaması uygulanır. İlk eşleştirmeyi kullanıcı etiketten doğrular. Otomatik tarama BarcodeDetector desteğine bağlıdır.
- Ekipman ayrıntılarında adet değiştirilebilir. Takımlarım seçilen parçaları gösterir. Eski takımlarda aynı adlı birden fazla ürün varsa görsel otomatik atanmaz.
- Günlük takvimde gün seçimi, aylık başarı, yem ve mera toplamları, fotoğraflı kayıt ve düzenleme sunar. Sıfır avlar başarı oranına dahildir. Av modu kayıtları ayrı kalır.
- Av modunda yem zorunlu değildir. Saat ve aynı meranın tahmini gösterilir. Sayfa görünürken model 10 dakika aralıklarla yenilenir. Veri eksikse uyarı gösterilir.
- Son 10 seçili katalog merası için rüzgâr ve dalga özeti zaman damgalı tutulur. 24 saati geçen veri gizlenir. Harita karoları, kişisel konumlar ve oturum istekleri bu özete girmez.
- Düğüm ekranı adım seçimi ve çizim durdurma içerir. Altı ders şematiktir. Dört sarım örneği tam düğüm simülasyonu değildir.
- Toplulukta günlükten tür, adet ve yem taslağı seçilebilir. Konum ve fotoğraf bu seçimle eklenmez. Kişisel aylık profil özeti cihazda hesaplanır. Hikâyelerde klavye erişimi ve mesajlarda son mesaja dönüş eklendi.

## Yedekleme

Ayarlar → Yedekleme ve eşitleme altında yerel JSON ve ayrıca fotoğraf arşivi bulunur. Cihaz JSON yedeği saha notları, değerlendirmeler, kıyı profilleri, hazırlık, fiyat ve barkod bilgilerini içerir. Bulut kapsamı genişletilmedi. Fotoğraf arşivi yalnız eksik görselleri ekler. Geri yüklerken tüm arşiv parçalarını kullan. Kimlik bağlantıları için normal cihaz yedeğini de koru.

## Sınırlar

- 1778 katalog kaydının 1413 tanesinde fotoğraf bağlantısı var. Dört görsel markasız ürüne ait örnektir. Yeni lisanslı model eşleşmesi doğrulanmadı. 365 eksik kayıt backend/photo-review14.jsonl içinde listeleniyor.
- 22 Aralık conditions-v12 dosyasında 64 METAR, 6933 fiziksel Marine satırı bulundu. Bunlar mera sayısı değildir. Biyokimya yok. Üretim iş akışı yalnız ana dalda çalışır.
- Doğrulanmış yerel batimetri, zemin ve baraj seviye verisi, gerçek sürü hareketleri, biyokimya servis testi ve tam İngilizce kapsamı açık.
- Fiziksel telefon, GPS, barkod kamerası, pil, push, iki hesaplı sosyal akış, hukuki değerlendirme ve mağaza işlemleri henüz doğrulanmadı.
