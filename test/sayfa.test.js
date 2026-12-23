import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { headers } from '../basliklar.mjs';
const read = f => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');

test('güvenlik başlıkları sayfadaki kodla uyumlu', () => assert.equal(read('_headers'), headers(), 'npm run basliklar çalıştır'));
test('oyun hiçbir yere veri göndermez', () => assert.doesNotMatch(read('index.html'), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|\/api\//));
