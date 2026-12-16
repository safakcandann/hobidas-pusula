# Hobidaş Pusula

Kıyı balıkçılığı için PWA (statik site, GitHub Pages). Derleme adımı yok.

- **Yerel çalıştırma:** `npm start` → http://127.0.0.1:8765
- **Testler:** `npm test`
- **Sürüm:** `version.json`; `index.html` ve `sw.js` içindeki `?v=` etiketleri aynı olmalı (release testi kontrol eder).
- **Bulut:** Supabase (`cloud-config.js`). SQL yamaları: `release994.sql`, `release999.sql`. Edge fonksiyonları: `supabase/functions/`.
- **Derinlik:** EMODnet `depth_sample` (negatif değer = deniz altı).
- **_arsiv/:** Artık yüklenmeyen eski sürüm dosyaları ve kılavuzlar. Siteye yüklemeye gerek yok.