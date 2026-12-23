# Yoink Knight

Silahsız bir şövalyesin: üstüne atılanı son anda kap, geri fırlat. Tarayıcıda oynanan piksel arena oyunu.

Oyna: https://play.enesodev.com

- `public/index.html`: oyunun tamamı
- `src/worker.js`: skor servisi (Cloudflare Workers + D1)
- `src/kurallar.js`: takma ad, gün ve puan denetimi
- `arsiv/`: claude.ai sürümü ve ilk oyun denemesi, yayına girmez

## Diller

Türkçe ve İngilizce. İlk açılışta tarayıcının dili seçilir, menüdeki EN/TR düğmesi değiştirir. `public/index.html` içinde veri tablolarının metinleri `'Türkçe|English'`, cümleler `_t('Türkçe', 'English')` biçimindedir. Yeni metni iki dilde yaz.

## Bilgisayarda çalıştır

```bash
npm install
npm run dene
```

Adres: http://localhost:8787

## Test

```bash
npm test
```

Sunucu açıkken `npm run test:api`. Dakikada 5 katılım sınırı olduğu için iki deneme arasında bir dakika bekle.

## Yayınla

```bash
npm run yayinla
```

Bu bilgisayarda ilk kez yayınlıyorsan önce `npx wrangler login` ile enesodev.com'un bulunduğu Cloudflare hesabına gir. Skorlar her yayında korunur. Adres ve veritabanı `wrangler.jsonc` içinde.

## Skorlar

- Oyuncu yalnızca takma ad verir. Anahtarı kendi tarayıcısında durur, tarayıcı verisi silinirse o ada geri dönülemez.
- Günlük tablolar 30 gün sonra silinir. Oyuncu adını ve skorlarını oyundan silebilir.
- Puan oyuncunun cihazından gelir. Sunucu imkânsız puanları eler ama hile tamamen engellenmez.
