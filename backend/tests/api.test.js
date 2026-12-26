import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createDB } from 'mysql-memory-server';

let db; let server; let base; let env; let pool;
const text = { th: { name1: 'ภูมิ', name2: 'มะลิ' }, en: {} };
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), crypto.randomBytes(300)]);
async function call(p, { method = 'GET', body, key, type = 'application/json', headers } = {}) {
  const r = await fetch(base + p, { method, headers: { ...(body && { 'content-type': type }), ...(key && { 'x-edit-key': key }), ...headers }, body: body && type === 'application/json' ? JSON.stringify(body) : body });
  return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) };
}
const make = async (draft = { v: 1, text }) => { const r = await call('/api/cards', { method: 'POST', body: { draft } }); assert.equal(r.status, 201); return r.body; };
const put = (c, draft, rev = c.rev) => call(`/api/cards/${c.id}`, { method: 'PUT', key: c.key, body: { rev, draft } });
const publish = (c, slug) => call(`/api/cards/${c.id}/publish`, { method: 'POST', key: c.key, body: { slug } });

before(async () => {
  db = await createDB({ dbName: 'wedding', logLevel: 'ERROR' });
  Object.assign(process.env, { DB_HOST: '127.0.0.1', DB_PORT: String(db.port), DB_NAME: 'wedding', DB_USER: db.username, DB_PASSWORD: '', WEB_ORIGINS: 'https://web.test', FREE_PUBLISH: 'true', UPLOAD_DIR: await fs.mkdtemp(path.join(os.tmpdir(), 'wd-')) });
  const m = await import('../src/migrate.js'); await m.migrate(); await m.migrate(); // รันซ้ำต้องไม่พัง
  ({ env } = await import('../src/env.js')); ({ pool } = await import('../src/db.js'));
  server = (await import('../src/app.js')).app.listen(0); await new Promise((r) => { server.once('listening', r); }); base = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 180000 });
after(async () => { server?.close(); await pool?.end(); await db?.stop(); });

test('สร้าง บันทึก และเปิดการ์ดด้วยกุญแจแก้ไขเท่านั้น', async () => {
  const c = await make();
  assert.equal((await call(`/api/cards/${c.id}`)).status, 403);
  assert.equal((await call(`/api/cards/${c.id}`, { key: 'wrong' })).status, 403);
  assert.equal((await put(c, { v: 1, skin: 'blue', text })).body.rev, 2);
  const r = await call(`/api/cards/${c.id}`, { key: c.key });
  assert.equal(r.body.draft.skin, 'blue'); assert.equal(r.body.published, false); assert.ok(!JSON.stringify(r.body).includes(c.key));
  const [[row]] = await pool.query('SELECT edit_hash FROM cards WHERE id = ?', [c.id]); assert.notEqual(row.edit_hash, c.key);
});

test('แก้จากสองเครื่อง เครื่องที่ถือฉบับเก่าบันทึกทับไม่ได้', async () => {
  const c = await make(); assert.equal((await put(c, { v: 1, text })).status, 200); assert.equal((await put(c, { v: 1, text })).status, 409);
});

test('ไม่รับข้อมูลที่ฝังโค้ดหรือรูปจากที่อื่น', async () => {
  const c = await make();
  const bad = [{ photos: ['https://evil.test/a.jpg'] }, { photos: ['data:image/png;base64,AAAA'] }, { watchPhoto: 'javascript:alert(1)' }, { plan: [['14:00', 'M0 0"/><script>']] }, { dress: ['red;}', '#ffffff', '#ffffff'] }, { skin: 'x' }, { order: ['menu'] }, { extra: 1 }, { text: { th: { __proto__x: 'a' }, en: {} } }];
  for (const b of bad) assert.equal((await put(c, { v: 1, text, ...b })).status, 400, JSON.stringify(b));
});

test('อัปโหลดรูป: รับเฉพาะ JPG/PNG จริง รูปเดิมไม่เก็บซ้ำ และเปิดดูได้', async () => {
  const c = await make(); const up = (body, type = 'image/png') => call(`/api/cards/${c.id}/images`, { method: 'POST', key: c.key, body, type });
  const a = await up(PNG); assert.equal(a.status, 201); assert.equal((await up(PNG)).body.file, a.body.file);
  assert.equal((await up(Buffer.from('<svg onload=alert(1)>'))).status, 400);
  assert.equal((await put(c, { v: 1, text, photos: [a.body.file] })).status, 200);
  const f = await fetch(`${base}/files/${c.id}/${a.body.file.slice(5)}`); assert.equal(f.status, 200); assert.equal(f.headers.get('content-type'), 'image/png'); assert.equal(f.headers.get('x-content-type-options'), 'nosniff');
  assert.equal((await fetch(`${base}/files/${c.id}/`)).status, 404); assert.equal((await fetch(`${base}/files/..%2f..%2fpackage.json`)).status >= 400, true);
});

test('เผยแพร่: ชื่อลิงก์ห้ามซ้ำ เปลี่ยนทีหลังไม่ได้ และยังไม่จ่ายเงินเผยแพร่ไม่ได้', async () => {
  const a = await make(); const b = await make();
  assert.equal((await call('/api/public/phum-mali')).status, 404);
  assert.equal((await publish(a, 'admin')).status, 409); assert.equal((await publish(a, 'ภูมิ')).status, 400);
  env.freePublish = false; assert.equal((await publish(a, 'phum-mali')).status, 402); assert.equal((await call('/api/public/phum-mali')).status, 404); env.freePublish = true;
  assert.equal((await publish(a, 'phum-mali')).status, 200); assert.equal((await publish(b, 'phum-mali')).status, 409); assert.equal((await publish(a, 'other-name')).status, 409);
  const r = await call('/api/public/phum-mali'); assert.equal(r.body.draft.text.th.name1, 'ภูมิ'); assert.deepEqual(Object.keys(r.body).sort(), ['draft', 'id']);
});

test('แขกตอบรับ: ส่งซ้ำเป็นการแก้คำตอบเดิม เจ้าของเท่านั้นที่เห็น', async () => {
  const c = await make(); await publish(c, 'rsvp-card'); const key = crypto.randomUUID(); const say = (b) => call('/api/public/rsvp-card/rsvp', { method: 'POST', body: { key, name: 'สมชาย', going: true, guests: 2, note: 'แพ้กุ้ง', ...b } });
  assert.equal((await say()).status, 201); assert.equal((await say({ guests: 3 })).status, 201); assert.equal((await say({ key: crypto.randomUUID(), name: 'สมหญิง', going: false, guests: 1 })).status, 201);
  assert.equal((await say({ name: ' ' })).status, 400); assert.equal((await say({ guests: 99 })).status, 400);
  const r = (await call(`/api/cards/${c.id}/rsvps`, { key: c.key })).body; assert.equal(r.list.length, 2); assert.equal(r.going, 3); assert.equal(r.declined, 1);
  assert.equal((await call(`/api/cards/${c.id}/rsvps`)).status, 403);
});

test('การ์ดหมดอายุ 1 ปีหลังวันงาน', async () => {
  const c = await make(); await put(c, { v: 1, text, date: '2020-01-01T10:00:00+07:00' }); await publish(c, 'old-card'); assert.equal((await call('/api/public/old-card')).status, 410);
});

test('เรียกข้ามโดเมนได้เฉพาะหน้าเว็บของเรา และ error ไม่โชว์รายละเอียดภายใน', async () => {
  assert.equal((await call('/api/health', { headers: { origin: 'https://web.test' } })).headers.get('access-control-allow-origin'), 'https://web.test');
  assert.equal((await call('/api/health', { headers: { origin: 'https://evil.test' } })).headers.get('access-control-allow-origin'), null);
  const r = await fetch(`${base}/api/cards`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad' }); assert.equal(r.status, 400); assert.equal((await r.json()).error.code, 'bad_request');
});

/* ---------- ห้องเกม ---------- */
const room = async (slug, n = 3) => {
  const c = await make(); await publish(c, slug); const u = `/api/public/${slug}/game`; const people = [];
  for (let i = 0; i < n; i += 1) people.push((await call(`${u}/join`, { method: 'POST', body: { name: `แขก${i}`, team: i % 2 ? 'b' : 'a' } })).body);
  const act = (a, more) => call(`/api/cards/${c.id}/game`, { method: 'POST', key: c.key, body: { a, ...more } });
  const as = (p, path_, body, method = body ? 'POST' : 'GET') => call(`${u}/${path_}`, { method, body, headers: { 'x-player': p.token } });
  return { c, u, people, act, as, look: async () => (await call(u)).body };
};
const jump = async (c, fn) => { const [[r]] = await pool.query('SELECT live FROM rooms WHERE card_id = ?', [c.id]); const L = JSON.parse(r.live); fn(L); await pool.query('UPDATE rooms SET live = ?, rev = rev + 1 WHERE card_id = ?', [JSON.stringify(L), c.id]); await new Promise((ok) => { setTimeout(ok, 520); }); };

test('ตอบคำถาม: เฉลยไม่หลุดก่อนเวลา ตอบได้ครั้งเดียว ข้อสุดท้ายจบด้วยอันดับ', async () => {
  const { c, people: [a, b, d], act, as, look } = await room('quiz-room');
  const setup = (await call(`/api/cards/${c.id}/game`, { key: c.key })).body.setup;
  assert.equal((await call(`/api/cards/${c.id}/game`, { method: 'PUT', key: c.key, body: { setup: { ...setup, quiz: [{ q: 'หนึ่ง', choices: ['ก', 'ข'], answer: 1 }, { q: 'สอง', choices: ['ก', 'ข'], answer: 0 }] } } })).status, 200);
  assert.equal((await call(`/api/cards/${c.id}/game`, { method: 'PUT', key: c.key, body: { setup: { ...setup, quiz: [{ q: 'x', choices: ['ก', 'ข'], answer: 3 }] } } })).status, 400);
  await act('quiz.open'); await act('quiz.next', { i: -1 }); await act('quiz.next', { i: -1 }); // กดซ้ำต้องไม่ข้ามข้อ
  let s = await look(); assert.equal(s.i, 0); assert.equal(s.answer, undefined); assert.ok(!JSON.stringify(s).includes('answer":1'));
  assert.equal((await as(a, 'answer', { i: 0, choice: 1 })).body.error.code, 'early');
  await jump(c, (L) => { L.startsAt = Date.now() - 100; });
  assert.equal((await as(a, 'answer', { i: 0, choice: 1 })).status, 201); assert.equal((await as(a, 'answer', { i: 0, choice: 0 })).body.error.code, 'answered');
  assert.equal((await as(b, 'answer', { i: 0, choice: 0 })).status, 201); assert.equal((await as(d, 'answer', { i: 1, choice: 0 })).status, 409); assert.equal((await as({ token: 'x' }, 'answer', { i: 0, choice: 0 })).status, 403);
  assert.equal((await as(a, 'me')).body.gained, null); // ระหว่างตอบยังไม่บอกว่าถูกหรือผิด
  await act('quiz.show'); s = await look(); assert.equal(s.answer, 1); assert.deepEqual(s.counts, [1, 1]); assert.ok(s.score.a > 0 && s.score.b === 0 && s.close > 0 && s.close < 1);
  const m = (await as(a, 'me')).body; assert.ok(m.gained >= 500); assert.equal(m.rank, 1);
  await act('quiz.next', { i: 0 }); await jump(c, (L) => { L.startsAt = Date.now() - 90000; L.endsAt = Date.now() - 5000; }); assert.equal((await as(d, 'answer', { i: 1, choice: 0 })).body.error.code, 'late');
  await act('quiz.show'); s = await look(); assert.equal(s.phase, 'end'); assert.equal(s.close, 1); assert.equal(s.top[0].name, 'แขก0');
});

test('สุ่มชื่อ: ผู้โชคดีไม่หลุดก่อนเฉลย คนที่ได้แล้วไม่ได้ซ้ำ และรวมคนที่ตอบรับไว้ได้', async () => {
  const { c, act, look, u } = await room('draw-room', 2);
  await call('/api/public/draw-room/rsvp', { method: 'POST', body: { key: crypto.randomUUID(), name: 'คุณแขก0', going: true, guests: 1 } }); await call('/api/public/draw-room/rsvp', { method: 'POST', body: { key: crypto.randomUUID(), name: 'ป้าสมศรี', going: true, guests: 1 } });
  await act('draw.open'); const won = [];
  for (let i = 0; i < 3; i += 1) {
    await act('draw.spin', { everyone: true }); let s = await look(); assert.equal(s.phase, 'spin'); assert.equal(s.winner, undefined); assert.equal(s.past.length, i); assert.equal(s.poolSize, 3 - i);
    await jump(c, (L) => { L.revealAt = Date.now() - 1; }); s = await look(); assert.equal(s.phase, 'show'); won.push(s.winner.name);
  }
  assert.deepEqual([...won].sort(), ['ป้าสมศรี', 'แขก0', 'แขก1'].sort()); assert.equal((await act('draw.spin', { everyone: true })).body.error.code, 'empty'); assert.ok(u);
});

test('บิงโก: กระดานต่างกัน ครบแถวจริงเท่านั้นถึงชนะ', async () => {
  const { c, people: [a, b], act, as, look } = await room('bingo-room', 2); await act('bingo.open');
  const A = (await as(a, 'me')).body.board; const B = (await as(b, 'me')).body.board; assert.equal(new Set(A).size, 16); assert.notDeepEqual(A, B); assert.deepEqual((await as(a, 'me')).body.board, A);
  assert.equal((await as(a, 'bingo', undefined, 'POST')).body.error.code, 'not_yet'); await act('bingo.call'); assert.equal((await look()).called.length, 1);
  await jump(c, (L) => { L.called = A.slice(0, 3); }); assert.equal((await as(a, 'bingo', undefined, 'POST')).status, 409);
  await jump(c, (L) => { L.called = A.slice(0, 4); }); const r = await Promise.all([1, 2, 3].map(() => as(a, 'bingo', undefined, 'POST'))); assert.deepEqual(r.map((x) => x.body.place), [1, 1, 1]); assert.equal((await look()).winners.length, 1);
});

test('ห้องเกม: เจ้าของเท่านั้นที่คุมได้ และต้องเผยแพร่การ์ดก่อน', async () => {
  const c = await make(); assert.equal((await call(`/api/cards/${c.id}/game`, { method: 'POST', key: c.key, body: { a: 'quiz.open' } })).body.error.code, 'not_published');
  assert.equal((await call(`/api/cards/${c.id}/game`, { method: 'POST', body: { a: 'quiz.open' } })).status, 403);
  const r = await room('own-room', 2); assert.equal((await r.act('constructor')).status, 400); await r.act('players.clear'); assert.equal((await r.look()).players, 0); assert.equal((await r.as(r.people[0], 'me')).status, 403);
});
