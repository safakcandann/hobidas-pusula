# V19 · Giriş yöntemleri ve hesap koruma

V18 yayını 322783462fba14774688464cd8b347f5737a20cf üzerine hazırlanan geliştirme sürümü. V19 yayımlanmadı. Canlı Supabase yapılandırması ve hesaplar değiştirilmedi.

## Üye akışı

- Önceden üyeliği olan kullanıcı mevcut e-posta ve parolasıyla oturum açar. Profil veya Ayarlar → Giriş yöntemleri üzerinden Google ya da Apple bağlar.
- Başlangıç ve dönüşte aynı kullanıcı kimliği beklenir. Bağlı sağlayıcı tekrar sunulmaz. Ayrı hesaplardan veri taşınmaz. Çakışan kimlikler için kayıt silinmez.
- Ayrı bir e-posta veya Apple gizli adresiyle doğrudan giriş yeni üyelik oluşturabilir. Önceden üyeliği olanlar önce eski yöntemle giriş yapmalı.
- Sağlayıcı listesi okunamadığında veya servis kapalı olduğunda e-posta girişi kalır. Google ve Apple düğmeleri yalnız ilgili hizmet etkin görünüyorsa gösterilir.
- Dönüş sayfası aynı sekmedeki PKCE akışını doğrular. Bekleyen işlem on dakika sonra geçersizdir. Sekme, cihaz veya PWA bağlamı değişirse yeniden başlatmak gerekebilir.
- V18 cihaz yedekleri ayrı yönetilir. Oturum açmak buluttan otomatik geri yükleme başlatmaz.

## Yayından önce

1. Önce test projesinde dene. Sağlayıcı panellerinde Supabase'in gösterdiği OAuth dönüş adresini kontrol et. Mevcut projenin varsayılan adresi `https://wsklpakjudcjtkozkqfg.supabase.co/auth/v1/callback`.
2. Google Cloud web istemcisi, izin ekranı ve Apple Developer App ID, Services ID, alan adı ve dönüş adreslerini hazırla. Gizli anahtarları yalnız sağlayıcı ve Supabase panellerinde yönet.
3. Supabase Auth içinde Google, Apple ve manuel kimlik bağlama ayarlarını doğrula. Uygulamanın kesin dönüş adresini izin listesine ekle. GitHub Pages için `https://safakcandann.github.io/hobidas-pusula/auth19.html`. Mevcut e-posta ve parola sıfırlama dönüş adreslerini koru.
4. Sağlayıcılarda doğrulanmış mevcut hesap, ayrı e-posta, Apple gizli adres, bağlı kimlik çakışması ve iptal akışlarını dene. Aynı kullanıcı kimliğini, profil, mesajlar, üyelik ve yedek erişimini karşılaştır.
5. iPhone ana ekranı ve Android üzerinde tarayıcıdan dönüş, parola kurtarma ve OAuth ile açılan hesapların silinme sürecini ayrı test ortamında doğrula. Gizlilik ve veri aktarımı metinlerini incelet.
6. Testlerden sonra sürüm aşamasını production yap. Bu dalın birleştirilmesi ayrı yayın kararıdır.

## Kontroller

`tests/mobile19.py` gerçek Supabase JS istemcisi ile yerel yanıtlar kullanır. Google ve Apple sunucularına bağlanmaz. Gerçek sağlayıcı erişimi, kullanıcı hesabı veya cihaz testi kanıtı değildir.

- [Supabase kimlik bağlama](https://supabase.com/docs/guides/auth/auth-identity-linking)
- [Google](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Apple](https://supabase.com/docs/guides/auth/social-login/auth-apple)
- [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
