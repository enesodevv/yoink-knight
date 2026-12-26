import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { headers } from '../basliklar.mjs';
const read = f => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');

test('güvenlik başlıkları sayfadaki kodla uyumlu', () => assert.equal(read('_headers'), headers(), 'npm run basliklar çalıştır'));
test('oyun hiçbir yere veri göndermez', () => assert.doesNotMatch(read('index.html'), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|\/api\//));

test('eski adres aynı sayfaya yönlenir, başka siteye gitmez', async () => {
  const { default: w } = await import('../yonlendirme/index.js');
  const git = u => w.fetch(new Request('https://play.enesodev.com' + u)).headers.get('location');
  assert.equal(git('/privacy?a=1'), 'https://yoinkknight.enesodev.com/privacy?a=1');
  for (const u of ['/', '//evil.com', '/\\evil.com', '/@evil.com']) assert.equal(new URL(git(u)).host, 'yoinkknight.enesodev.com');
});
