# Yoink Knight

Silahsız bir şövalyesin: üstüne atılanı son anda kap, geri fırlat. Tarayıcıda oynanan piksel arena oyunu.

Oyna: https://yoinkknight.enesodev.com

- `public/index.html`: oyunun tamamı
- `basliklar.mjs`: sayfanın güvenlik başlıklarını üretir
- `yonlendirme/`: eski adres play.enesodev.com'u yeni adrese yönlendirir. Google Play'deki gizlilik bağlantısı oradan geçtiği için kaldırma. Yayınlamak için: `npx wrangler deploy -c yonlendirme/wrangler.jsonc`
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

## Yayınla

```bash
npm run yayinla
```

Bu bilgisayarda ilk kez yayınlıyorsan önce `npx wrangler login` ile enesodev.com'un bulunduğu Cloudflare hesabına gir. Adres `wrangler.jsonc` içinde.

## Android

Uygulama `public/` içindeki aynı oyunu paketler. İzin istemez, internetsiz çalışır. Mağaza metinleri ve görselleri `play/` içinde.

```bash
cd android && ./gradlew bundleRelease
```

Android SDK gerekir. İmza anahtarı `android/imza/` içindedir ve repoya girmez, yedeğini sakla. Play'e her yeni yüklemede `android/app/build.gradle` içindeki `versionCode` değerini artır.

## Gizlilik

Oyuncular arasında sıralama yok. Rekorlar yalnızca oyuncunun kendi tarayıcısında durur, oyun hiçbir yere veri göndermez.
