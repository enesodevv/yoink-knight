// public/_headers dosyasını üretir. Sayfadaki kodun özeti (hash) yazılır:
// tarayıcı yalnızca bizim kodumuzu çalıştırır, araya sokulan kodu engeller.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('./public/', import.meta.url);

export function headers() {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  const csp = [`default-src 'none'`, `script-src ${hashes.join(' ')}`, `style-src 'unsafe-inline' https://fonts.googleapis.com`, `font-src https://fonts.gstatic.com`,
    `img-src 'self' data:`, `connect-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`].join('; ');
  return `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
`;
}
if (process.argv[1]?.endsWith("basliklar.mjs")) writeFileSync(new URL("_headers", root), headers());
