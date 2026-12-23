# Yoink Knight

Silahsız bir şövalyesin: üstüne atılanı son anda kap, geri fırlat. Tarayıcıda oynanan piksel arena oyunu.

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

1. https://dash.cloudflare.com adresinde ücretsiz hesap aç.
2. `npx wrangler login` ile giriş yap.
3. `npm run yayinla`. İlk yayında veritabanı kendiliğinden oluşur, kimliği `wrangler.jsonc` dosyasına yazılır. Bu değişikliği repoya ekle.

Oyunda değişiklik yapınca yalnızca 3. adımı tekrarla, skorlar korunur.

## Skorlar

- Oyuncu yalnızca takma ad verir. Anahtarı kendi tarayıcısında durur, tarayıcı verisi silinirse o ada geri dönülemez.
- Günlük tablolar 30 gün sonra silinir. Oyuncu adını ve skorlarını oyundan silebilir.
- Puan oyuncunun cihazından gelir. Sunucu imkânsız puanları eler ama hile tamamen engellenmez.
