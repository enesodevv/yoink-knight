import test from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, cleanName, plausible } from '../src/kurallar.js';

test('gün Türkiye saatiyle değişir', () => {
  assert.equal(dayKey(Date.parse('2026-12-23T20:59:59Z')), '2026-12-23');
  assert.equal(dayKey(Date.parse('2026-12-23T21:00:00Z')), '2026-12-24');
  assert.equal(dayKey(Date.parse('2026-12-31T22:00:00Z'), 1), '2026-12-31');
});
test('takma ad', () => {
  assert.deepEqual(cleanName('  Işıl   Ç. '), { name: 'Işıl Ç.', key: 'ışıl ç.' });
  for (const v of ['a', '<b>x</b>', '...', 'x'.repeat(17), 7, null, 'F u c k']) assert.equal(cleanName(v), null);
});
test('gerçek turlar geçer, imkânsızlar elenir', () => {
  // Otomatik oyuncunun gerçek sonuçları: puan, dalga, yakalayış, saniye
  for (const [score, wave, catches, t] of [[2280, 7, 21, 60], [22870, 30, 103, 200], [1035, 6, 14, 78], [20525, 28, 94, 181]])
    assert.ok(plausible({ score, wave, catches }, t));
  for (const [b, t] of [[{ score: 999995, wave: 5, catches: 10 }, 60], [{ score: 20000, wave: 30, catches: 100 }, 5], [{ score: 101, wave: 2, catches: 2 }, 60], [{ score: '100', wave: 2, catches: 2 }, 60], [{ score: 100, wave: 2, catches: 900 }, 60], [{}, 60]])
    assert.ok(!plausible(b, t));
});
