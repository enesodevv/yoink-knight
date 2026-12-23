import { dayKey, cleanName, plausible } from './kurallar.js';

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, token TEXT NOT NULL, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, board TEXT NOT NULL, arena INTEGER NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS scores(board TEXT NOT NULL, player TEXT NOT NULL, score INTEGER NOT NULL, wave INTEGER NOT NULL, arena INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(board, player)) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS sira ON scores(board, score DESC)',
];
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const fail = (code, status) => json({ error: code }, status);
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function body(req) {
  const text = await req.text();
  if (text.length > 1000) return {};
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
async function player(req, db) {
  const m = /^Bearer ([0-9a-f-]{36})\.([0-9a-f-]{36})$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  return db.prepare('SELECT id, name FROM players WHERE id = ? AND token = ?').bind(m[1], await sha(m[2])).first();
}

async function join(req, db) {
  const n = cleanName((await body(req)).name);
  if (!n) return fail('isim', 400);
  const id = crypto.randomUUID(), token = crypto.randomUUID();
  const r = await db.prepare('INSERT INTO players(id, token, name, key, at) VALUES(?, ?, ?, ?, ?) ON CONFLICT(key) DO NOTHING')
    .bind(id, await sha(token), n.name, n.key, Date.now()).run();
  return r.meta.changes ? json({ id, token, name: n.name }) : fail('dolu', 409);
}

// Tur başlangıcını sunucu saatiyle kaydeder, süre denetimi buna dayanır
async function run(req, db, ctx) {
  const b = await body(req), now = Date.now();
  let board = 'all', arena = b.arena;
  if (b.day !== undefined) { if (b.day !== dayKey(now)) return fail('gun', 409); board = 'd:' + b.day; arena = 0; }
  if (!Number.isInteger(arena) || arena < 0 || arena > 3) return fail('arena', 400);
  const id = crypto.randomUUID();
  await db.prepare('INSERT INTO runs(id, board, arena, at) VALUES(?, ?, ?, ?)').bind(id, board, arena, now).run();
  if (Math.random() < .005) ctx.waitUntil(db.batch([
    db.prepare('DELETE FROM runs WHERE at < ?').bind(now - 2 * 864e5),
    db.prepare("DELETE FROM scores WHERE board LIKE 'd:%' AND board < ?").bind('d:' + dayKey(now, 30)),
  ]));
  return json({ run: id });
}

async function score(req, db) {
  const me = await player(req, db);
  if (!me) return fail('giris', 401);
  const b = await body(req);
  if (typeof b.run !== 'string') return fail('tur', 400);
  // Önce turu tüketir: aynı tur iki kez gönderilemez
  const r = await db.prepare('DELETE FROM runs WHERE id = ? RETURNING board, arena, at').bind(b.run).first();
  if (!r) return fail('tur', 409);
  const now = Date.now();
  if (now - r.at > 2 * 864e5 || !plausible(b, (now - r.at) / 1000)) return fail('puan', 422);
  await db.prepare(`INSERT INTO scores(board, player, score, wave, arena, at) VALUES(?, ?, ?, ?, ?, ?)
    ON CONFLICT(board, player) DO UPDATE SET score = excluded.score, wave = excluded.wave, arena = excluded.arena, at = excluded.at
    WHERE excluded.score > scores.score`).bind(r.board, me.id, b.score, b.wave, r.arena, now).run();
  return json({ ok: true });
}

async function board(req, db, url) {
  const tab = url.searchParams.get('tab'), key = tab === '2' ? 'all' : 'd:' + dayKey(Date.now(), tab === '1' ? 1 : 0), me = await player(req, db);
  const [top, count, mine] = await db.batch([
    db.prepare('SELECT s.player, p.name, s.score, s.wave, s.arena FROM scores s JOIN players p ON p.id = s.player WHERE s.board = ? ORDER BY s.score DESC, s.at LIMIT 20').bind(key),
    db.prepare('SELECT COUNT(*) n FROM (SELECT 1 FROM scores WHERE board = ? LIMIT 1000)').bind(key),
    db.prepare('SELECT s.score, s.wave, s.arena, (SELECT COUNT(*) FROM (SELECT 1 FROM scores o WHERE o.board = s.board AND (o.score > s.score OR (o.score = s.score AND o.at < s.at)) LIMIT 1000)) + 1 AS rank FROM scores s WHERE s.board = ? AND s.player = ?').bind(key, me?.id ?? ''),
  ]);
  const row = (r, rank, name, self) => ({ rank, name, s: r.score, w: r.wave, a: r.arena, me: self });
  const rows = top.results.map((r, i) => row(r, i + 1, r.name, r.player === me?.id)), m = mine.results[0];
  if (m && !rows.some(r => r.me)) rows.push(row(m, m.rank, me.name, true));
  return json({ rows, total: count.results[0].n, name: me?.name ?? null });
}

async function leave(req, db) {
  const me = await player(req, db);
  if (!me) return fail('giris', 401);
  await db.batch([db.prepare('DELETE FROM scores WHERE player = ?').bind(me.id), db.prepare('DELETE FROM players WHERE id = ?').bind(me.id)]);
  return json({ ok: true });
}

const ROUTES = { 'POST /api/join': join, 'POST /api/run': run, 'POST /api/score': score, 'GET /api/board': board, 'DELETE /api/me': leave };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), name = `${req.method} ${url.pathname}`, h = ROUTES[name];
    if (!h) return fail('yok', 404);
    const origin = req.headers.get('origin');
    if (origin && origin !== url.origin) return fail('kaynak', 403);
    if (req.method !== 'GET') {
      const { success } = await (h === join ? env.KATIL : env.YAZ).limit({ key: req.headers.get('cf-connecting-ip') || 'yerel' });
      if (!success) return fail('yavas', 429);
    }
    const go = () => h(req.clone(), env.DB, h === board ? url : ctx);
    try {
      try { return await go(); } catch (e) {
        if (!/no such table/.test(String(e))) throw e;
        await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s))); // ilk istek tabloları kurar
        return await go();
      }
    } catch (e) { console.error(name, e); return fail('sunucu', 503); }
  },
};
