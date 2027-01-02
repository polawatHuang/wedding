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
const publishNow = (c, slug, extra) => call(`/api/cards/${c.id}/publish`, { method: 'POST', key: c.key, body: { slug, ...extra } });
const reviewIt = (c, b) => call(`/api/cards/${c.id}/review`, { method: 'PUT', key: c.key, body: { name: 'ภูมิ & มะลิ', rating: 3, body: 'ทำง่ายกว่าที่คิดไว้', ...b } });
// ช่วงทดลองต้องรีวิวก่อนได้ลิงก์ ทำเหมือนลูกค้าจริง: ระบบขอเมื่อไร รีวิวแล้วกดใหม่
const publish = async (c, slug) => { const r = await publishNow(c, slug); if (r.body?.error?.code !== 'review_first') return r; await reviewIt(c); return publishNow(c, slug); };

before(async () => {
  db = await createDB({ dbName: 'wedding', logLevel: 'ERROR' });
  Object.assign(process.env, { DB_HOST: '127.0.0.1', DB_PORT: String(db.port), DB_NAME: 'wedding', DB_USER: db.username, DB_PASSWORD: '', WEB_ORIGINS: 'https://web.test', DATA_KEY: crypto.randomBytes(32).toString('base64'), SLIP_DIR: await fs.mkdtemp(path.join(os.tmpdir(), 'ws-')), API_URL: 'https://api.test', FREE_PUBLISH: 'true', UPLOAD_DIR: await fs.mkdtemp(path.join(os.tmpdir(), 'wd-')) });
  const m = await import('../src/migrate.js'); await m.migrate(); await m.migrate(); // รันซ้ำต้องไม่พัง
  ({ env } = await import('../src/env.js')); ({ pool } = await import('../src/db.js'));
  // migrate 007 เปิด Open Beta ให้ แล้วลบออก เพื่อให้แต่ละข้อสลับฟรี/เก็บเงินเองได้
  const [beta] = await pool.query("SELECT value FROM settings WHERE name = 'free'"); assert.equal(beta[0].value, 'true'); const [end] = await pool.query("SELECT value FROM settings WHERE name = 'free_until'"); assert.equal(end[0].value, '2027-01-30'); await pool.query("DELETE FROM settings WHERE name IN ('free', 'free_until')"); // ลบวันสิ้นสุดด้วย ชุดทดสอบจะได้ไม่พังเองเมื่อเลยวันนั้น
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

test('บันทึกตุ๊กตาที่แต่งแล้วได้ แต่ไม่รับทรงผมหรือสีที่ไม่รู้จัก', async () => {
  const c = await make(); const dolls = { g: { hair: 'messy', cloth: '#24365f' }, f: { hair: 'long', tint: '#4a2c22', skin: '#c58a63' } };
  const r = await put(c, { v: 1, dolls, text }); assert.equal(r.status, 200); c.rev = r.body.rev;
  assert.equal((await put(c, { v: 1, pair: 'doll', text })).status, 400); const q = await put(c, { v: 1, pair: 'photo', text }); assert.equal(q.status, 200); c.rev = q.body.rev;
  const w = await put(c, { v: 1, pair: 'art', dolls, text }); assert.equal(w.status, 200); c.rev = w.body.rev;
  for (const bad of [{ f: { hair: 'slick' } }, { g: { cloth: 'red;}' } }, { x: {} }, { g: { hat: 'a' } }]) assert.equal((await put(c, { v: 1, dolls: bad, text })).status, 400, JSON.stringify(bad));
});
test('บันทึกได้ทุกธีม แต่ไม่รับธีมที่ไม่มีอยู่', async () => {
  const c = await make();
  const { skins } = await (await fetch(`${base}/api/config`)).json(); assert.ok(skins.includes('fair'), 'หน้าเว็บต้องรู้ว่าหลังบ้านรับธีมไหน');
  for (const skin of ['lotus', 'night', 'sky', 'villa', 'palace', 'vine', 'coast', 'forest', 'fair', 'space', 'zoo', 'seal', 'gatsby', 'velvet', 'ivy', 'pearl', 'autumn', 'mocha', 'emerald', 'folk', 'meadow', 'olive', 'navy', 'locket', 'glass', 'gilt', 'euca', 'letter', 'mauve', 'terra', 'dusk', 'garden', 'toile', 'relief', 'arch', 'podere', 'jade', 'etch', 'vellum', 'candela', 'keepsake', 'satin', 'bordeaux', 'blush', 'crystal', 'lace', 'lily', 'aisle', 'cocoa', 'blue']) { const r = await put(c, { v: 1, skin, text }); assert.equal(r.status, 200, skin); c.rev = r.body.rev; }
  assert.equal((await put(c, { v: 1, skin: 'nope', text })).status, 400);
});

test('ไม่รับข้อมูลที่ฝังโค้ดหรือรูปจากที่อื่น', async () => {
  const c = await make();
  const bad = [{ photos: ['https://evil.test/a.jpg'] }, { photos: ['data:image/png;base64,AAAA'] }, { watchPhoto: 'javascript:alert(1)' }, { venuePhoto: 'https://evil.test/a.jpg' }, { pics: { coda: 'https://evil.test/a.jpg' } }, { pics: { 'x"]': 'assets/photo-2.webp' } }, { plan: [['14:00', 'M0 0"/><script>']] }, { dress: ['red;}', '#ffffff', '#ffffff'] }, { skin: 'x' }, { order: ['menu'] }, { extra: 1 }, { text: { th: { __proto__x: 'a' }, en: {} } }];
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
  // แขกขอลบชื่อตาม PDPA: เจ้าของลบได้ คนอื่นและเจ้าของการ์ดใบอื่นลบไม่ได้
  const rid = r.list[0].id; const drop = (id, key, n = rid) => call(`/api/cards/${id}/rsvps/${n}`, { method: 'DELETE', key }); const o = await make();
  assert.equal((await drop(c.id)).status, 403); assert.equal((await drop(o.id, o.key)).status, 404); assert.equal((await drop(c.id, c.key, 'x')).status, 404);
  assert.equal((await drop(c.id, c.key)).body.list.length, 1); assert.equal((await drop(c.id, c.key)).status, 404);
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

test('เช็กอิน: แขกใส่ชื่อเอง แก้ชื่อได้จากเครื่องเดิม เห็นรายชื่อได้เฉพาะเจ้าของ และชื่อเข้าสุ่มเอง', async () => {
  const { c, act, look } = await room('door-room', 1); const own = (p = '', method, body) => call(`/api/cards/${c.id}/checkins${p}`, { method, body, key: c.key }); const at = (b) => call('/api/public/door-room/checkin', { method: 'POST', body: b });
  const key = crypto.randomUUID(); const a = await at({ key, name: ' ป้าสมศี ', guests: 3, note: 'รักกันนาน ๆ' }); assert.equal(a.status, 201); assert.equal(a.body.no, 1); assert.equal(a.body.name, 'ป้าสมศี');
  const b = await at({ key, name: 'ป้าสมศรี', guests: 3 }); assert.equal(b.body.id, a.body.id, 'แก้ชื่อ ไม่ใช่คนใหม่'); assert.equal((await at({ key: crypto.randomUUID(), name: 'คุณแขก0' })).body.no, 2);
  for (const bad of [{ key, name: '' }, { key: 'x', name: 'ก' }, { key, name: 'ก', guests: 0 }, { key, name: 'ก'.repeat(81) }]) assert.equal((await at(bad)).status, 400); assert.equal((await call('/api/public/no-such-room/checkin', { method: 'POST', body: { key, name: 'ก' } })).status, 404);
  assert.equal((await call(`/api/cards/${c.id}/checkins`)).status, 403); let r = (await own()).body; assert.equal(r.people, 4); assert.deepEqual(r.list.map((x) => x.name), ['คุณแขก0', 'ป้าสมศรี']); assert.ok(!JSON.stringify(await look()).includes('ป้าสมศรี'), 'รายชื่อต้องไม่หลุดไปหน้าสาธารณะ');
  r = (await own('', 'POST', { name: 'ลุงชัย' })).body; assert.equal(r.list.length, 3);
  await act('draw.open'); await act('draw.spin', {}); assert.equal((await look()).poolSize, 3, 'แขก0 อยู่ทั้งสองที่ นับครั้งเดียว'); await jump(c, (L) => { L.revealAt = Date.now() - 1; }); const s = await look(); assert.equal(s.arrived, 3); const w = s.winner; assert.ok(['แขก0', 'ป้าสมศรี', 'ลุงชัย'].includes(w.name)); if (w.name === 'ป้าสมศรี') assert.equal(w.kid, a.body.id);
  const other = await make(); assert.equal((await call(`/api/cards/${other.id}/checkins/${a.body.id}`, { method: 'DELETE', key: other.key })).status, 404, 'ลบแขกของงานอื่นไม่ได้');
  assert.equal((await own(`/${a.body.id}`, 'DELETE')).body.list.length, 2); assert.equal((await own('', 'DELETE')).body.people, 0);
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

/* ---------- เงิน สมาชิก ผู้ดูแล: ใช้ Slip2Go และ LINE จำลอง ไม่เรียกของจริง ---------- */
const real = globalThis.fetch; let slipAnswer; let slipAsked; let lineSub = 'Uone'; let aiAnswer; let aiAsked;
let mapAsked; let mapAnswer; let hops = []; let HOP = {};
let songAsked = []; let songAnswer;
let site = null; // หน้าเว็บที่ผู้ช่วยมาอ่านข้อมูล
globalThis.fetch = async (u, o) => {
  const { host, pathname } = new URL(u);
  if (host === 'slip.test') { slipAsked = { auth: o.headers.Authorization, payload: JSON.parse(o.body.get('payload')) }; if (slipAnswer === 'down') throw new Error('down'); return Response.json(slipAnswer); }
  if (host === 'web.test') { if (!site) throw new Error('down'); return site(); }
  if (host === 'places.googleapis.com') { mapAsked = { key: o.headers['X-Goog-Api-Key'], ...JSON.parse(o.body) }; return mapAnswer(); }
  if (/goo\.gl$|google\.com$|^169\./.test(host)) { hops.push(String(u)); const to = HOP[String(u)]; return new Response(null, to ? { status: 302, headers: { location: to } } : { status: 200 }); }
  if (host === 'www.googleapis.com' || pathname === '/oembed') { songAsked.push({ url: String(u), key: o.headers?.['X-Goog-Api-Key'] }); return songAnswer(new URL(u)); }
  if (host === 'api.minimax.io') { const b = JSON.parse(o.body); aiAsked = { url: String(u), auth: o.headers.Authorization, ...b }; if (aiAnswer === 'down') throw new Error('down'); return aiAnswer(b); }
  if (host === 'api.line.me') { const f = Object.fromEntries(o.body); if (pathname.endsWith('/token')) return f.code === 'good' && f.code_verifier && f.client_secret === 'line-secret' ? Response.json({ id_token: 't' }) : Response.json({}, { status: 400 }); return Response.json({ iss: 'https://access.line.me', aud: f.client_id, nonce: f.nonce, sub: lineSub, name: 'มะลิ', exp: Date.now() / 1000 + 600 }); }
  return real(u, o);
};
const auth = (t) => ({ authorization: `Bearer ${t}` });
const adminOn = async () => { const { createAdmin } = await import('../src/services/auth.js'); await createAdmin('boss', 'a-long-test-password'); return (await call('/api/admin/login', { method: 'POST', body: { username: 'boss', password: 'a-long-test-password' } })).body.token; };
const setup = async (body) => { const t = await adminOn(); const r = await call('/api/admin/settings', { method: 'PUT', headers: auth(t), body: { ...body, confirm: 'a-long-test-password' } }); assert.equal(r.status, 200, JSON.stringify(r.body)); return t; };
const jpg = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), crypto.randomBytes(200)]);
const sendSlip = async (c, buf = jpg()) => { const r = await real(`${base}/api/cards/${c.id}/pay`, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-edit-key': c.key }, body: buf }); return { status: r.status, body: await r.json() }; };
const PAY = { price: 999, promptpay: '0812345678', account_name: 'ทดสอบ ระบบ', receiver_type: '02001', receiver_number: '0812345678', slip2go_url: 'https://slip.test', slip2go_secret: 'slip-secret' };

test('QR พร้อมเพย์: checksum ตามมาตรฐานและล็อกยอดเงิน', async () => {
  const { crc16, promptpay } = await import('../src/services/payments.js'); assert.equal(crc16('123456789'), '29B1');
  const q = promptpay('0812345678', 999); assert.ok(q.includes('0113' + '0066812345678') && q.includes('5406999.00') && q.includes('5802TH')); assert.equal(q.slice(-4), crc16(q.slice(0, -4)));
});

test('จ่ายเงิน: ผ่านเมื่อ Slip2Go ยืนยันเท่านั้น สลิปเดิมใช้ซ้ำข้ามการ์ดไม่ได้', async () => {
  await setup(PAY); env.freePublish = false; const c = await make(); assert.equal((await publish(c, 'pay-one')).status, 402);
  const p = (await call(`/api/cards/${c.id}/pay`, { key: c.key })).body; assert.equal(p.price, 999); assert.match(p.qr, /^data:image\/png/);
  slipAnswer = { code: '200402', message: 'x', data: { amount: 1, transRef: 'R0' } }; let r = await sendSlip(c); assert.equal(r.body.paid, false); assert.equal(r.body.status, 'rejected'); assert.match(r.body.message, /ยอดเงิน/);
  assert.equal(slipAsked.auth, 'Bearer slip-secret'); assert.deepEqual(slipAsked.payload.checkAmount, { type: 'eq', amount: '999' }); assert.equal(slipAsked.payload.checkReceiver[0].accountNumber, '0812345678');
  slipAnswer = { code: '200200', data: { amount: 500, transRef: 'R1' } }; assert.equal((await sendSlip(c)).body.paid, false); // ยอดในคำตอบต้องตรงด้วย
  slipAnswer = { code: '200000', data: { amount: 999, transRef: 'R1b' } }; assert.equal((await sendSlip(c)).body.paid, false); // พบสลิปแต่ไม่ได้ตรวจเงื่อนไข
  slipAnswer = { code: '200200', data: { amount: 999, transRef: 'R2' } }; const buf = jpg(); r = await sendSlip(c, buf); assert.equal(r.body.paid, true); assert.equal((await publish(c, 'pay-one')).status, 200);
  const d = await make(); assert.equal((await sendSlip(d, buf)).body.error.code, 'slip_used'); assert.equal((await sendSlip(d)).body.paid, false); assert.equal((await publish(d, 'pay-two')).status, 402); // รูปใหม่แต่เลขอ้างอิงเดิม
  const same = await Promise.all([await make(), await make()].map((x) => { slipAnswer = { code: '200200', data: { amount: 999, transRef: 'R3' } }; return sendSlip(x); })); assert.equal(same.filter((x) => x.body.paid).length, 1); // ส่งพร้อมกันได้แค่ใบเดียว
  env.freePublish = true;
});

test('Slip2Go ล่ม: เก็บสลิปไว้ให้ผู้ดูแลอนุมัติ และสลิปถูกเข้ารหัส', async () => {
  const t = await setup(PAY); env.freePublish = false; const c = await make(); slipAnswer = 'down'; const buf = jpg(); assert.equal((await sendSlip(c, buf)).body.status, 'review');
  const { list } = (await call('/api/admin/payments?status=review', { headers: auth(t) })).body; const p = list.find((x) => x.card_id === c.id); assert.equal(p.names, 'ภูมิ & มะลิ');
  assert.ok(!(await fs.readFile(path.join(env.slips, `${p.id}.bin`))).includes(buf.subarray(3, 40)));
  const img = await real(`${base}/api/admin/payments/${p.id}/slip`, { headers: auth(t) }); assert.deepEqual(Buffer.from(await img.arrayBuffer()), buf); assert.equal((await real(`${base}/api/admin/payments/${p.id}/slip`)).status, 401);
  assert.equal((await call(`/api/admin/payments/${p.id}`, { method: 'POST', headers: auth(t), body: { ok: true } })).status, 200); assert.equal((await call(`/api/admin/payments/${p.id}`, { method: 'POST', headers: auth(t), body: { ok: false } })).status, 409);
  assert.equal((await call('/api/admin/payments?status=paid', { headers: auth(t) })).body.list.find((x) => x.id === p.id).message, '', 'รายการที่อนุมัติแล้วต้องไม่ขึ้นว่าไม่พบยอด'); assert.equal((await publish(c, 'pay-review')).status, 200); env.freePublish = true;
});

test('ผู้ดูแล: ค่าลับไม่ถูกส่งกลับและเข้ารหัสในฐานข้อมูล ลูกค้าเข้าไม่ได้', async () => {
  const t = await setup(PAY); const r = await call('/api/admin/overview', { headers: auth(t) }); assert.equal(r.body.settings.slip2go_secret, true); assert.ok(!JSON.stringify(r.body).includes('slip-secret'));
  const [rows] = await pool.query('SELECT * FROM settings'); assert.ok(!JSON.stringify(rows).includes('slip-secret')); assert.equal((await call('/api/admin/overview')).status, 401);
  assert.equal((await call('/api/admin/login', { method: 'POST', body: { username: 'boss', password: 'nope' } })).status, 401); assert.equal((await call('/api/admin/settings', { method: 'PUT', headers: auth(t), body: { slip2go_url: 'http://x' } })).status, 400);
  const c = await make(); await publish(c, 'bye-card'); assert.equal((await call(`/api/admin/cards/${c.id}`, { method: 'DELETE', headers: auth(t) })).status, 200); assert.equal((await call('/api/public/bye-card')).status, 404);
  const [a] = await pool.query("SELECT action FROM audits WHERE action = 'card.delete'"); assert.equal(a.length, 1);
});

const login = async (sub, verifier = 'v'.repeat(40)) => {
  lineSub = sub; const ch = crypto.createHash('sha256').update(verifier).digest('hex');
  const a = await real(`${base}/api/auth/line/start?web=https://web.test&c=${ch}`, { redirect: 'manual' }); const u = new URL(a.headers.get('location')); assert.equal(u.searchParams.get('redirect_uri'), 'https://api.test/api/auth/line/callback');
  const cookie = a.headers.get('set-cookie').split(';')[0]; const b = await real(`${base}/api/auth/line/callback?code=good&state=${u.searchParams.get('state')}`, { redirect: 'manual', headers: { cookie } }); return { to: b.headers.get('location'), cookie };
};
test('LINE Login: รหัสใช้ครั้งเดียว ใช้ได้เฉพาะเครื่องที่เริ่ม แล้วเปิดการ์ดจากเครื่องอื่นได้', async () => {
  await setup({ line_channel: '1234567890', line_secret: 'line-secret' }); const { to, cookie } = await login('Uone'); const code = to.split('#login=')[1]; assert.ok(to.startsWith('https://web.test/#login='));
  const ex = (v) => call('/api/auth/line/exchange', { method: 'POST', body: { code, verifier: v } }); assert.equal((await ex('x'.repeat(40))).status, 401); const s = (await ex('v'.repeat(40))).body; assert.equal(s.name, 'มะลิ'); assert.equal((await ex('v'.repeat(40))).status, 401);
  assert.match((await real(`${base}/api/auth/line/callback?code=good&state=bad`, { redirect: 'manual', headers: { cookie } })).headers.get('location'), /login=fail/); assert.equal((await real(`${base}/api/auth/line/start?web=https://evil.test&c=${'a'.repeat(64)}`, { redirect: 'manual' })).status, 400);
  const c = await make(); assert.equal((await call(`/api/cards/${c.id}/claim`, { method: 'POST', key: c.key, headers: { 'x-session': s.token } })).status, 200);
  assert.equal((await call('/api/me/cards', { headers: auth(s.token) })).body.list[0].id, c.id); assert.equal((await call(`/api/cards/${c.id}`, { headers: auth(s.token) })).status, 200);
  const o = (await call('/api/auth/line/exchange', { method: 'POST', body: { code: (await login('Utwo')).to.split('#login=')[1], verifier: 'v'.repeat(40) } })).body; assert.equal((await call(`/api/cards/${c.id}`, { headers: auth(o.token) })).status, 403); assert.equal((await call(`/api/cards/${c.id}/claim`, { method: 'POST', key: c.key, headers: { 'x-session': o.token } })).status, 409);
  const k = (await call(`/api/cards/${c.id}/key`, { method: 'POST', headers: auth(s.token) })).body.key; assert.equal((await call(`/api/cards/${c.id}`, { key: c.key })).status, 403); assert.equal((await call(`/api/cards/${c.id}`, { key: k })).status, 200);
  await call('/api/auth/sign-out', { method: 'POST', headers: auth(s.token) }); assert.equal((await call('/api/me/cards', { headers: auth(s.token) })).status, 401);
});

const boss = async (username, password) => (await import('../src/services/auth.js')).adminLogin({ username, password }).then((r) => r.token); // ไม่ผ่าน HTTP เพราะเส้นทางเข้าสู่ระบบจำกัดจำนวนครั้ง
const as = (t, p, method = 'GET', body) => call(`/api/admin${p}`, { method, headers: auth(t), body });
const MY = 'a-long-test-password';

test('ช่วงทดลองหมดเองเมื่อสิ้นวันที่กำหนดตามเวลาไทย', async () => {
  const { all, forAdmin, isOver, save } = await import('../src/services/settings.js');
  assert.equal(isOver('2027-01-30', Date.parse('2027-01-30T16:59:59Z')), false); assert.equal(isOver('2027-01-30', Date.parse('2027-01-30T17:00:00Z')), true); assert.equal(isOver(''), false);
  const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10); const set = async (b) => { await save(b); return forAdmin(); }; const passed = { code: 'day_passed', status: 400 }; /* เรียกตรง เพราะเส้นทาง HTTP จำกัดจำนวนครั้งที่บันทึก */ const conf = async () => (await call('/api/config')).body;
  const on = await set({ free: true, free_until: day(3) }); assert.deepEqual([on.free, on.free_until], [true, day(3)]); assert.equal((await conf()).free_until, day(3));
  await assert.rejects(set({ free_until: day(-1) }), passed); await assert.rejects(set({ free_until: '2027-02-31' }), { code: 'invalid' });
  assert.equal((await set({ free_until: day(0) })).free, true, 'วันสุดท้ายยังฟรี');
  // วันผ่านไปเองระหว่างที่สวิตช์ยังเปิด: ใบใหม่ต้องจ่าย และเปิดใหม่ต้องเลือกวันใหม่
  (await all()).free_until = day(-1);
  const c = await conf(); assert.deepEqual([c.free, c.review_first, c.free_until], [false, false, '']); assert.equal((await publish(await make(), 'trial-over')).status, 402);
  await pool.query("UPDATE settings SET value = ? WHERE name = 'free_until'", [day(-1)]);
  await assert.rejects(set({ free: true }), passed);
  const again = await set({ free: true, free_until: '' }); assert.deepEqual([again.free, again.free_until], [true, '']);
  await set({ free: false }); await pool.query("DELETE FROM settings WHERE name IN ('free', 'free_until')"); Object.assign(await all(), { free: '', free_until: '' }); // ค่าที่ระบบจำไว้ต้องกลับเป็นเดิม ข้อถัดไปจะได้ไม่เจอค่าของข้อนี้
});

test('เปิด/ปิดใช้ฟรีจากหน้าผู้ดูแล มีผลทันทีและชนะค่าใน .env', async () => {
  const t = await adminOn(); assert.equal(env.freePublish, true); assert.equal((await call('/api/config')).body.free, true);
  assert.equal((await as(t, '/settings', 'PUT', { free: 'false' })).status, 400);
  assert.equal((await as(t, '/settings', 'PUT', { free: false })).body.free, false); assert.equal((await call('/api/config')).body.free, false);
  const c = await make(); assert.equal((await publish(c, 'free-switch')).status, 402);
  await as(t, '/settings', 'PUT', { free: true }); assert.equal((await publish(c, 'free-switch')).status, 200);
  // ปิด Open Beta แล้ว: ใบที่สร้างลิงก์ไว้ยังเปิดและแก้ต่อได้ฟรี ใบใหม่ต้องจ่าย
  await as(t, '/settings', 'PUT', { free: false }); assert.equal((await call('/api/public/free-switch')).status, 200);
  const own = (await call(`/api/cards/${c.id}`, { key: c.key })).body; assert.equal(own.published, true);
  assert.equal((await put(c, own.draft, own.rev)).status, 200); assert.equal((await publish(await make(), 'after-beta')).status, 402);
  await pool.query("DELETE FROM settings WHERE name = 'free'");
});

test('จัดการผู้ดูแล: ต้องยืนยันรหัสตัวเอง ลบตัวเองไม่ได้ คนที่ถูกลบหรือตั้งรหัสใหม่หลุดทันที', async () => {
  const { createAdmin } = await import('../src/services/auth.js'); await createAdmin('boss', MY); const t = await boss('boss', MY);
  assert.equal((await call('/api/admin/admins')).status, 401);
  assert.equal((await as(t, '/admins', 'POST', { username: 'nid', confirm: 'wrong' })).status, 403); assert.equal((await as(t, '/admins', 'POST', { username: 'นิด', confirm: MY })).status, 400);
  const n = await as(t, '/admins', 'POST', { username: 'nid', confirm: MY }); assert.equal(n.status, 201); assert.ok(n.body.password.length >= 12);
  assert.equal((await as(t, '/admins', 'POST', { username: 'BOSS', confirm: MY })).status, 409); assert.ok(await boss('boss', MY), 'เพิ่มชื่อซ้ำต้องไม่เปลี่ยนรหัสเดิม');
  const { list } = (await as(t, '/admins')).body; assert.ok(!JSON.stringify(list).includes('hash')); const id = (u) => list.find((x) => x.username === u).id; assert.equal(list.find((x) => x.me).username, 'boss');
  assert.equal((await as(t, `/admins/${id('boss')}`, 'DELETE', { confirm: MY })).status, 409); assert.equal((await as(t, `/admins/${id('nid')}`, 'DELETE', {})).status, 403);
  const n1 = await boss('nid', n.body.password); const r = await as(t, `/admins/${id('nid')}/reset`, 'POST', { confirm: MY }); assert.equal(r.status, 200); assert.equal((await as(n1, '/admins')).status, 401); await assert.rejects(boss('nid', n.body.password));
  const [n2, n3] = [await boss('nid', r.body.password), await boss('nid', r.body.password)]; assert.equal((await as(n2, '/password', 'PUT', { confirm: r.body.password, password: 'short' })).status, 400); assert.equal((await as(n2, '/password', 'PUT', { confirm: 'wrong', password: 'new-long-password' })).status, 403);
  assert.equal((await as(n2, '/password', 'PUT', { confirm: r.body.password, password: 'new-long-password' })).status, 200); assert.equal((await as(n2, '/admins')).status, 200); assert.equal((await as(n3, '/admins')).status, 401); assert.ok(await boss('nid', 'new-long-password'));
  assert.equal((await as(t, `/admins/${id('nid')}`, 'DELETE', { confirm: MY })).status, 200); assert.equal((await as(n2, '/admins')).status, 401);
});

test('ประวัติ: บอกว่าใครทำอะไร ชื่อยังอยู่หลังลบผู้ดูแล ไม่มีรหัสหรือค่าลับ และเปิดดูย้อนหลังได้', async () => {
  const t = await boss('boss', MY); assert.equal((await call('/api/admin/history')).status, 401); const c = await make(); await as(t, `/cards/${c.id}/grant`, 'POST');
  await as(t, '/settings', 'PUT', { price: 1200, contact: '', slip2go_secret: 'hidden-value', confirm: MY }); await as(t, '/settings', 'PUT', { price: 1200, slip2go_secret: '' });
  let { list } = (await as(t, '/history')).body; assert.equal(list[0].action, 'settings.save'); assert.ok(list[0].target.includes('price') && list[0].target.includes('slip2go_secret')); assert.equal(list[1].action, 'card.grant', 'บันทึกโดยไม่เปลี่ยนอะไรต้องไม่ขึ้นประวัติ'); assert.equal(list[1].names, 'ภูมิ & มะลิ'); assert.equal(list[1].actor, 'boss');
  assert.ok(list.some((x) => x.actor === 'nid' && x.action === 'password.change')); assert.ok(list.some((x) => x.action === 'payment.approve' && x.names)); const all = JSON.stringify(list); for (const s of ['hidden-value', 'new-long-password', MY]) assert.ok(!all.includes(s));
  await as(t, `/cards/${c.id}`, 'DELETE'); ({ list } = (await as(t, '/history')).body); assert.equal(list[0].action, 'card.delete'); assert.equal(list[0].names, '');
  await pool.query(`INSERT INTO audits (admin_id, actor, action) VALUES ${Array(60).fill("(1, 'boss', 'login')").join(',')}`);
  const p1 = (await as(t, '/history')).body; assert.equal(p1.list.length, 50); assert.equal(p1.more, true); const p2 = (await as(t, `/history?before=${p1.list[49].id}`)).body; assert.ok(p2.list[0].id < p1.list[49].id);
});

const say = (content) => () => Response.json({ choices: [{ message: { content } }], base_resp: { status_code: 0 } });
const ask = (content, page = 'home', more = []) => call('/api/chat', { method: 'POST', body: { page, messages: [...more, { role: 'user', content }] } });

test('แชต: ปิดอยู่จนกว่าจะใส่ key ตอบจากข้อเท็จจริง และปุ่มพาไปได้เฉพาะหน้าที่อนุญาต', async () => {
  const t = await adminOn(); assert.equal((await call('/api/config')).body.chat, false); assert.equal((await ask('ราคา')).body.error.code, 'chat_off');
  assert.equal((await as(t, '/settings', 'PUT', { line_oa: 'https://evil.test' })).status, 400);
  const set = await import('../src/services/settings.js'); // เรียกตรง ไม่ให้กินเพดานจำนวนครั้งของข้ออื่น
  for (const bad of ['http://facebook.com/a', 'https://facebook.com.evil.test/a', 'https://evil.test/facebook.com/a', 'javascript:alert(1)', 'https://facebook.com/"><script>']) await assert.rejects(set.save({ facebook: bad }), { status: 400 }, bad);
  await set.save({ facebook: 'https://www.facebook.com/jqwedding', tiktok: 'https://www.tiktok.com/@jqwedding' });
  assert.deepEqual((await call('/api/config')).body.social, { facebook: 'https://www.facebook.com/jqwedding', tiktok: 'https://www.tiktok.com/@jqwedding' });
  await as(t, '/settings', 'PUT', { price: 999, minimax_key: 'mm-secret', line_oa: '@JQWedding' });
  const web = (await call('/api/config')).body; assert.equal(web.chat, true); assert.equal(web.line_oa, '@jqwedding'); assert.ok(!JSON.stringify(web).includes('mm-secret'));
  const o = (await as(t, '/overview')).body; assert.equal(o.settings.minimax_key, true); assert.ok(!JSON.stringify(o).includes('mm-secret'));
  aiAnswer = say('<think>ลับ</think>**999 บาท** ค่ะ [[create]] [[https://evil.test]] [[tool-doll]] [[line]] [[price]]');
  const r = await ask('ราคาเท่าไร'); assert.deepEqual(r.body, { text: '999 บาท ค่ะ', links: [{ to: 'create', label: 'เริ่มทำการ์ดฟรี' }, { to: 'line', label: 'คุยกับแอดมินใน LINE' }] });
  assert.equal(aiAsked.url, 'https://api.minimax.io/v1/chat/completions'); assert.equal(aiAsked.auth, 'Bearer mm-secret'); assert.equal(aiAsked.model, 'MiniMax-M3.1-Flash');
  assert.match(aiAsked.messages[0].content, /999 บาทต่องาน/); assert.match(aiAsked.messages[0].content, /ภายใน 7 วัน/); assert.ok(!/วิดีโอ/.test(aiAsked.messages[0].content), 'ฟีเจอร์ที่ยังไม่เปิดต้องไม่หลุดไปถึงลูกค้า');
  aiAnswer = say('ได้ค่ะ [[tool-doll]]'); assert.equal((await ask('เปลี่ยนผม', 'create')).body.links[0].to, 'tool-doll');
});

test('แชต: อ่านข้อมูลจากหน้าเว็บ รู้ธีมใหม่เอง และเว็บล่มก็ยังตอบได้', async () => {
  const { forget } = await import('../src/integrations/site.js'); const t = await boss('boss', MY); await as(t, '/settings', 'PUT', { minimax_key: 'mm-secret', line_oa: '@jqwedding' }); const sys = () => aiAsked.messages[0].content;
  aiAnswer = say('ลองดูที่ [[demo-beach]] ก่อนได้ค่ะ\n[[demo-beach]] [[demo-nope]] [[contact]]'); forget();
  let r = await ask('มีธีมทะเลไหม'); assert.deepEqual(r.body.links.map((l) => l.to), ['contact'], 'ธีมที่ไม่มีจริงต้องไม่กลายเป็นปุ่ม'); assert.match(sys(), /วังทองยามเย็น/);
  assert.equal((await as(t, '/chat-test', 'POST')).body.web, false);
  site = () => Response.json({ text: `ธีมหาดทรายขาว (รหัส beach) ${'ก'.repeat(300)}`, themes: [{ id: 'beach', name: 'หาดทรายขาว' }] }); forget();
  r = await ask('มีธีมทะเลไหม'); assert.match(sys(), /ธีมหาดทรายขาว/); assert.deepEqual(r.body, { text: 'ลองดูที่ “เปิดตัวอย่างหาดทรายขาว” ก่อนได้ค่ะ', links: [{ to: 'demo-beach', label: 'เปิดตัวอย่างหาดทรายขาว' }, { to: 'contact', label: 'ช่องทางติดต่อ' }] });
  assert.equal((await as(t, '/chat-test', 'POST')).body.web, true);
  await call('/api/chat', { method: 'POST', body: { page: 'theme', theme: 'beach', messages: [{ role: 'user', content: 'ธีมนี้เหมาะกับงานแบบไหน' }] } }); assert.match(sys(), /ธีมที่กำลังดูหรือใช้: หาดทรายขาว/);
  // ราคาจากหน้าผู้ดูแลมาก่อนข้อความที่เว็บจำไว้
  await as(t, '/settings', 'PUT', { price: 1290 }); await ask('ราคา'); assert.match(sys(), /1290 บาทต่องาน/); await as(t, '/settings', 'PUT', { price: 999 });
  site = () => new Response('<html>', { status: 200 }); forget(); assert.equal((await ask('ราคา')).status, 200); assert.match(sys(), /วังทองยามเย็น/); site = null; forget();
});

test('แชต: คำถามผิดรูปแบบไม่ถึง MiniMax ล่มแล้วลูกค้าไม่เห็น error ดิบ และหยุดเมื่อครบโควตา', async () => {
  const t = await adminOn(); aiAsked = null; aiAnswer = say('ค่ะ');
  for (const b of [{ page: 'home', messages: [] }, { page: 'home', messages: [{ role: 'system', content: 'x' }] }, { page: 'home', messages: [{ role: 'user', content: 'ก'.repeat(601) }] }, { page: 'home', messages: [{ role: 'user', content: 'x' }, { role: 'assistant', content: 'y' }] }]) assert.equal((await call('/api/chat', { method: 'POST', body: b })).status, 400);
  assert.equal(aiAsked, null);
  aiAnswer = 'down'; let r = await ask('สวัสดี'); assert.equal(r.status, 503); assert.equal(r.body.error.code, 'chat_off');
  aiAnswer = (b) => (b.thinking ? Response.json({ error: 'unknown field' }, { status: 400 }) : say('ได้ค่ะ')()); assert.equal((await ask('สวัสดี')).body.text, 'ได้ค่ะ');
  aiAnswer = () => Response.json({ base_resp: { status_code: 1004, status_msg: 'raw provider text' } }); r = await call('/api/admin/chat-test', { method: 'POST', headers: auth(t) }); assert.match(r.body.error.message, /API key/); assert.ok(!JSON.stringify(r.body).includes('raw provider'));
  assert.equal((await call('/api/admin/chat-test', { method: 'POST' })).status, 401);
  const used = (await as(t, '/overview')).body.chatToday; await as(t, '/settings', 'PUT', { chat_daily: used + 2 }); aiAnswer = say('ค่ะ');
  const many = await Promise.all([1, 2, 3, 4].map((i) => ask(`ถาม ${i}`))); assert.equal(many.filter((x) => x.status === 200).length, 2);
  await as(t, '/settings', 'PUT', { chat_daily: 0 }); assert.equal((await call('/api/config')).body.chat, false);
});

test('คืนเงิน: บันทึกได้เฉพาะการ์ดที่ยังไม่สร้างลิงก์ แล้วการ์ดกลับเป็นยังไม่จ่าย', async () => {
  const t = await setup(PAY); env.freePublish = false; const c = await make(); slipAnswer = { code: '200200', data: { amount: 999, transRef: 'RF1' } }; assert.equal((await sendSlip(c)).body.paid, true);
  const of = async (x, st = 'paid') => (await as(t, `/payments?status=${st}`)).body.list.find((p) => p.card_id === x.id);
  const p = await of(c); assert.equal(p.message, ''); assert.equal((await call(`/api/admin/payments/${p.id}/refund`, { method: 'POST' })).status, 401);
  assert.equal((await as(t, `/payments/${p.id}/refund`, 'POST')).status, 200); assert.equal((await as(t, `/payments/${p.id}/refund`, 'POST')).status, 409); assert.ok(await of(c, 'refunded'));
  assert.equal((await publish(c, 'refunded-card')).status, 402); assert.equal((await sendSlip(c)).body.paid, false, 'สลิปที่คืนเงินแล้วใช้ซ้ำไม่ได้');
  assert.equal((await as(t, '/history')).body.list[0].action, 'payment.refund');
  const d = await make(); slipAnswer = { code: '200200', data: { amount: 999, transRef: 'RF2' } }; await sendSlip(d); assert.equal((await publish(d, 'kept-card')).status, 200);
  assert.equal((await as(t, `/payments/${(await of(d)).id}/refund`, 'POST')).body.error.code, 'published'); env.freePublish = true;
});

test('ลบการ์ดเอง: หายทั้งการ์ดและลิงก์แขก แต่ใบที่มีรายการจ่ายเงินต้องให้ร้านลบ', async () => {
  env.freePublish = true; const c = await make(); const del = (x, key = x.key) => call(`/api/cards/${x.id}`, { method: 'DELETE', key }); const image = await call(`/api/cards/${c.id}/images`, { method: 'POST', key: c.key, type: 'image/png', body: PNG }); assert.equal(image.status, 201);
  assert.equal((await publish(c, 'gone-card')).status, 200); assert.equal((await call('/api/public/gone-card')).status, 200);
  assert.equal((await del(c, 'wrong')).status, 403); assert.equal((await call('/api/public/gone-card')).status, 200);
  assert.equal((await del(c)).status, 200); assert.equal((await call('/api/public/gone-card')).status, 404); assert.equal((await call(`/api/cards/${c.id}`, { key: c.key })).status, 403);
  await assert.rejects(fs.access(path.join(env.uploads, c.id))); assert.equal((await publish(await make(), 'gone-card')).status, 200, 'ชื่อลิงก์ว่างให้ใช้ใหม่');
  await as(await boss('boss', MY), '/settings', 'PUT', PAY); env.freePublish = false; const p = await make(); slipAnswer = { code: '200200', data: { amount: 999, transRef: 'DEL1' } }; assert.equal((await sendSlip(p)).body.paid, true);
  assert.equal((await del(p)).body.error.code, 'has_payment'); assert.equal((await call(`/api/cards/${p.id}`, { key: p.key })).status, 200);
  await pool.query('UPDATE cards SET paid_at = NULL WHERE id = ?', [p.id]);
  for (const st of ['refunded', 'review', 'checking']) { await pool.query('UPDATE payments SET status = ? WHERE card_id = ?', [st, p.id]); assert.equal((await del(p)).status, 409, st); }
  await pool.query("UPDATE payments SET status = 'rejected' WHERE card_id = ?", [p.id]); assert.equal((await del(p)).status, 200); env.freePublish = true;
});

test('โค้ดส่วนลด: ยอดใน QR และสลิปลดตามโค้ด ปิดโค้ดแล้วคนที่ใส่ไว้ได้ราคาเดิม และเปลี่ยนโค้ดหลังส่งสลิปไม่ได้', async () => {
  const t = await setup(PAY); env.freePublish = false; const add = (b) => as(t, '/codes', 'POST', b); const NID = { code: 'nid100', partner: 'ร้านนิด', discount: 100, commission: 150 };
  assert.equal((await call('/api/admin/codes')).status, 401); assert.equal((await call('/api/admin/stats')).status, 401);
  assert.equal((await add(NID)).body.code, 'NID100'); assert.equal((await add(NID)).status, 409);
  for (const bad of [{ code: 'ก' }, { discount: 999 }, { discount: 900, commission: 150 }, { partner: '' }, { discount: -1 }]) assert.equal((await add({ ...NID, code: 'BAD', ...bad })).status, 400, JSON.stringify(bad));
  const seen = await call('/api/codes/nid100'); assert.deepEqual(seen.body, { code: 'NID100', discount: 100, price: 899 }, 'ลูกค้าต้องไม่เห็นชื่อพาร์ตเนอร์หรือค่าคอม'); assert.equal((await call('/api/codes/NOPE')).status, 404);
  const c = (await call('/api/cards', { method: 'POST', body: { draft: { v: 1, text }, code: 'nid100', source: 'partner' } })).body; const put_ = (x, code) => call(`/api/cards/${x.id}/code`, { method: 'PUT', key: x.key, body: { code } });
  assert.equal((await call('/api/cards', { method: 'POST', body: { draft: { v: 1, text }, code: 'NOPE', source: '<x>' } })).status, 201, 'โค้ดผิดต้องไม่ขวางการทำการ์ด');
  let p = (await call(`/api/cards/${c.id}/pay`, { key: c.key })).body; assert.deepEqual([p.price, p.full, p.discount, p.code], [899, 999, 100, 'NID100']); assert.ok(!JSON.stringify({ ...p, qr: 0 }).includes('150'));
  assert.equal((await put_(c, '')).body.price, 999); assert.equal((await put_(c, 'NOPE')).status, 404); assert.equal((await put_(c, 'NID100')).body.price, 899); assert.equal((await call(`/api/cards/${c.id}/code`, { method: 'PUT', body: { code: 'NID100' } })).status, 403);
  await as(t, '/codes/NID100', 'PUT', { active: false }); const d = await make(); assert.equal((await put_(d, 'NID100')).status, 404); assert.equal((await call(`/api/cards/${c.id}/pay`, { key: c.key })).body.price, 899);
  slipAnswer = { code: '200200', data: { amount: 999, transRef: 'C0' } }; assert.equal((await sendSlip(c)).body.paid, false); assert.equal(slipAsked.payload.checkAmount.amount, '899'); assert.equal((await put_(c, '')).status, 409, 'สลิปรอตรวจอยู่');
  p = (await as(t, '/payments?status=review')).body.list.find((x) => x.card_id === c.id); assert.equal(p.amount, 899); assert.equal(p.code, 'NID100'); await as(t, `/payments/${p.id}`, 'POST', { ok: true }); assert.equal((await put_(c, '')).status, 409);
  const of = async () => (await as(t, '/codes')).body.list.find((x) => x.code === 'NID100'); let k = await of(); assert.deepEqual([k.used, k.sold, k.income, k.due, k.waiting, k.paid_out], [1, 1, 899, 0, 150, 0], 'ยังขอคืนเงินได้ ค่าคอมจึงยังไม่ถึงกำหนด');
  assert.equal((await as(t, '/codes/NID100/payout', 'POST', { amount: 150 })).status, 409); assert.equal((await publish(c, 'code-card')).status, 200); assert.equal((await of()).due, 150);
  assert.equal((await as(t, '/codes/NID100/payout', 'POST', { amount: 100 })).status, 409); const two = await Promise.all([1, 2].map(() => as(t, '/codes/NID100/payout', 'POST', { amount: 150 }))); assert.equal(two.filter((x) => x.status === 200).length, 1, 'กดซ้ำต้องไม่จ่ายสองรอบ');
  k = await of(); assert.deepEqual([k.due, k.waiting, k.paid_out], [0, 0, 150]); assert.equal((await as(t, '/history')).body.list[0].target, 'NID100 150 บาท'); env.freePublish = true;
});

test('ตัวหนังสือที่แต่งเองเก็บได้ครบ และไม่รับค่าที่แทรกโค้ดได้', async () => {
  const c = await make(); const look = { fonts: { head: 'charm', text: 'maitree' }, size: { text: 110 }, style: { names: { f: 'sriracha', s: 140, c: '#7a1730', b: true }, location: { s: 80 } } };
  const r = await put(c, { v: 1, text, ...look }); assert.equal(r.status, 200); const d = (await call(`/api/cards/${c.id}`, { key: c.key })).body.draft; for (const k in look) assert.deepEqual(d[k], look[k]);
  for (const bad of [{ fonts: { head: "x';}body{" } }, { style: { names: { c: 'red;x' } } }, { style: { names: { s: 9999 } } }, { style: { 'a"]': { s: 90 } } }, { style: { names: { z: 1 } } }, { size: { head: 1 } }]) assert.equal((await put(c, { v: 1, text, ...bad }, r.body.rev)).status, 400);
  assert.equal((await call('/api/config')).body.type, 1);
});

test('ใส่รูปสถานที่และเปลี่ยนรูปเฉพาะจุดได้ และหน้าเว็บรู้ว่าหลังบ้านรับแล้ว', async () => {
  const c = await make(); const up = await call(`/api/cards/${c.id}/images`, { method: 'POST', key: c.key, type: 'image/png', body: PNG }); assert.equal(up.status, 201);
  assert.equal((await put(c, { v: 1, text, venuePhoto: up.body.file, pics: { coda: up.body.file } })).status, 200); assert.deepEqual((await call(`/api/cards/${c.id}`, { key: c.key })).body.draft.pics, { coda: up.body.file }); assert.equal((await call(`/api/cards/${c.id}`, { key: c.key })).body.draft.venuePhoto, up.body.file);
  assert.equal((await call('/api/config')).body.hall, 2);
});

test('สถิติ: นับยอดรวมตามที่มาและยอดขายตามวันไทย ไม่รับค่าที่ไม่รู้จัก', async () => {
  const t = await boss('boss', MY); const hit = (step, source) => call('/api/hit', { method: 'POST', body: { step, source } }); const s0 = (await as(t, '/stats?days=7')).body;
  assert.equal((await hit('visit', 'tiktok')).status, 204); await hit('visit', 'tiktok'); await hit('start', 'tiktok'); assert.equal((await hit('visit', 'evil')).status, 400); assert.equal((await hit('paid', 'direct')).status, 400);
  const s = (await as(t, '/stats?days=7')).body; assert.equal(s.total.visit - s0.total.visit, 2); const k = s.sources.find((x) => x.source === 'tiktok'); assert.deepEqual([k.visit, k.start, k.paid], [2, 1, 0]);
  const p = s.sources.find((x) => x.source === 'partner'); assert.deepEqual([p.paid, p.published, p.baht], [1, 1, 899]); assert.equal(s.daily.length, 7); assert.equal(s.daily.at(-1).baht, s.total.baht, 'ทุกยอดในการทดสอบนี้จ่ายวันนี้');
  assert.equal((await as(t, '/stats?days=1;x')).body.days, 30);
  const c = await make(); await put(c, { v: 1, credit: false, text }); assert.equal((await call(`/api/cards/${c.id}`, { key: c.key })).body.draft.credit, false);
});

test('สถิติรายหน้า: นับคน ครั้ง เวลา หน้าถัดไป และคนที่ออก ไม่รับหน้าที่ไม่รู้จัก', async () => {
  const t = await boss('boss', MY); const v = (body) => call('/api/view', { method: 'POST', body }); const of = async (k) => (await as(t, '/stats?days=1')).body.pages.find((x) => x.page === k);
  assert.equal((await v({ page: 'home', prev: '', first: true })).status, 204); await v({ page: 'home', prev: '', first: false }); await v({ page: 'pick', prev: 'home', first: true });
  await v({ page: 'home', secs: 10, more: false }); await v({ page: 'home', secs: 20, more: true }); await v({ page: 'home', secs: 30, more: false });
  assert.deepEqual(await of('home'), { page: 'home', views: 2, people: 1, secs: 30, next: [{ page: 'pick', n: 1 }], left: 1 }); assert.equal((await of('pick')).left, 1);
  for (const bad of [{ page: 'evil', prev: '', first: true }, { page: 'home', prev: 'evil', first: true }, { page: 'home', secs: 1e9, more: false }, { page: 'home', prev: '', first: true, ip: '1' }, {}]) assert.equal((await v(bad)).status, 400);
  const hit = (step) => call('/api/hit', { method: 'POST', body: { step, source: 'direct' } }); for (const k of ['scroll', 'demo', 'pick', 'named', 'change', 'share']) assert.equal((await hit(k)).status, 204); const s = (await as(t, '/stats?days=1')).body; assert.deepEqual([s.days, s.daily.length, s.total.named, s.total.share], [1, 1, 1, 1]); assert.match(s.since, /^\d{4}-\d\d-\d\d$/);
});

test('เดารหัสผู้ดูแล: ผิดครบ 5 ครั้งถูกพัก แม้รหัสถูกก็ต้องรอ และชื่อที่ไม่มีจริงตอบเหมือนกัน', async () => {
  const { createAdmin } = await import('../src/services/auth.js'); await createAdmin('guarded', MY); const { adminLogin } = await import('../src/services/auth.js'); const go = (username, password, code) => adminLogin({ username, password, code }).then((r) => r, (e) => ({ status: e.status, code: e.code }));
  for (const u of ['guarded', 'ghost']) { for (let i = 0; i < 5; i += 1) assert.equal((await go(u, 'wrong')).status, 401); assert.deepEqual(await go(u, MY), { status: 429, code: 'locked' }); }
  assert.equal((await go('GUARDED ', MY)).status, 429, 'เปลี่ยนตัวพิมพ์หรือเติมช่องว่างต้องไม่หลุดการพัก');
  const [a] = await pool.query("SELECT target FROM audits WHERE action = 'login.block' AND target = 'guarded'"); assert.equal(a.length, 1);
  await pool.query('UPDATE login_guard SET until_at = DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 SECOND)'); assert.ok((await go('guarded', MY)).token); assert.equal((await go('guarded', 'wrong')).status, 401, 'เข้าได้แล้วเริ่มนับใหม่');
});

test('รหัส 2 ชั้น: เปิดแล้วรหัสผ่านอย่างเดียวเข้าไม่ได้ รหัสเดิมใช้ซ้ำไม่ได้ และเจ้าของเข้าได้แม้ถูกแกล้งให้พัก', async () => {
  const { codeAt, stepNow } = await import('../src/services/totp.js'); assert.equal(codeAt('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 1), '287082', 'ตรงกับตัวอย่างใน RFC 6238');
  const { createAdmin, adminLogin } = await import('../src/services/auth.js'); await createAdmin('two', MY); const go = (password, code) => adminLogin({ username: 'two', password, code }).then((r) => r, (e) => ({ status: e.status, code: e.code }));
  const t = (await go(MY)).token; assert.equal((await as(t, '/2fa/start', 'POST', { confirm: 'no' })).status, 403); const s = (await as(t, '/2fa/start', 'POST', { confirm: MY })).body; assert.match(s.url, /^otpauth:\/\/totp\//);
  assert.ok((await go(MY)).token, 'ยังไม่ยืนยันรหัสต้องยังไม่เปิด'); assert.equal((await as(t, '/2fa/on', 'POST', { ticket: s.ticket, code: '12' })).status, 400);
  const other = (await go(MY)).token; assert.equal((await as(t, '/2fa/on', 'POST', { ticket: s.ticket, code: codeAt(s.secret, stepNow() - 1) })).status, 200); assert.equal((await as(other, '/overview')).status, 401); assert.equal((await as(t, '/overview')).status, 200);
  const [row] = await pool.query("SELECT totp FROM admins WHERE username = 'two'"); assert.ok(row[0].totp && !row[0].totp.includes(s.secret)); assert.ok(!JSON.stringify((await as(t, '/admins')).body).includes(row[0].totp));
  assert.equal((await go(MY)).code, 'need_code'); for (let i = 0; i < 6; i += 1) await go('wrong');
  assert.equal((await go(MY)).code, 'locked'); const now = codeAt(s.secret, stepNow()); const both = await Promise.all([go(MY, now), go(MY, now)]); assert.equal(both.filter((r) => r.token).length, 1); assert.ok(!(await go(MY, now)).token);
  assert.equal((await as(t, '/2fa/off', 'POST', { confirm: MY, code: '000000' })).status, 403);
  await createAdmin('two', MY); assert.ok((await go(MY)).token, 'ตั้งรหัสใหม่จากเครื่องแม่ข่ายต้องล้างรหัส 2 ชั้นด้วย');
});

test('เปลี่ยนบัญชีรับเงินต้องยืนยันรหัสผ่าน ขโมยเครื่องที่เปิดค้างไว้ก็ย้ายเงินไม่ได้', async () => {
  const { createAdmin } = await import('../src/services/auth.js'); await createAdmin('boss', MY); const t = await boss('boss', MY); await as(t, '/settings', 'PUT', { ...PAY, confirm: MY }); const put_ = (b) => as(t, '/settings', 'PUT', b); const r = await put_({ promptpay: '0899999999' }); assert.equal(r.status, 403); assert.equal(r.body.error.code, 'need_confirm');
  assert.equal((await put_({ promptpay: '0899999999', confirm: 'wrong' })).body.error.code !== 'need_confirm', true); assert.equal((await as(t, '/overview')).body.settings.promptpay, PAY.promptpay); assert.equal((await put_({ price: 999 })).status, 200);
  assert.equal((await put_({ promptpay: '0899999999', confirm: MY })).status, 200); assert.equal((await put_({ promptpay: PAY.promptpay, confirm: MY })).status, 200);
});

test('กดรีเฟรชรัว ๆ: ถามฐานข้อมูลครั้งเดียว แต่เจ้าของบันทึกแล้วแขกเห็นทันที', async () => {
  await pool.query("INSERT INTO settings (name, value) VALUES ('free', 'true') ON DUPLICATE KEY UPDATE value = 'true'"); await new Promise((r) => { setTimeout(r, 10100); });
  const c = await make(); assert.equal((await publish(c, 'f5-card')).status, 200); const real_ = pool.query.bind(pool); let n = 0; pool.query = (...a) => { if (String(a[0]).includes('slug = :slug')) n += 1; return real_(...a); };
  try { const all = await Promise.all(Array.from({ length: 60 }, () => call('/api/public/f5-card'))); assert.ok(all.every((r) => r.status === 200)); assert.equal(n, 1); } finally { pool.query = real_; }
  assert.equal((await put(c, { v: 1, text: { ...text, th: { ...text.th, name1: 'ใหม่' } } })).status, 200); assert.equal((await call('/api/public/f5-card')).body.draft.text.th.name1, 'ใหม่');
});

test('คนเยอะเกินที่เครื่องไหว: ตอบให้ลองใหม่ทันที ไม่ปล่อยให้ค้างทั้งระบบ', async () => {
  const { MAX_NOW, shed } = await import('../src/routes/common.js'); const { EventEmitter } = await import('node:events'); const open = []; let passed = 0;
  const res = () => Object.assign(new EventEmitter(), { status(s) { this.code = s; return this; }, set() { return this; }, json() { return this; } }); for (let i = 0; i < MAX_NOW; i += 1) { const r = res(); open.push(r); shed({}, r, () => { passed += 1; }); }
  const last = res(); shed({}, last, () => { passed += 1; }); assert.equal(passed, MAX_NOW); assert.equal(last.code, 503); open.forEach((r) => r.emit('close')); shed({}, res(), () => { passed += 1; }); assert.equal(passed, MAX_NOW + 1);
});

test('บทความ: ร่างไม่หลุดออกหน้าเว็บ เผยแพร่ แก้ เอาลง และลบได้เฉพาะผู้ดูแล', async () => {
  const t = await boss('boss', MY); const first = (await call('/api/articles')).body.list; assert.equal(first.length, 15); for (const x of ['thai-wedding-tradition-origins', 'why-beautiful-wedding-ecard', 'wedding-planning-checklist']) assert.ok(first.some((r) => r.slug === x), x); assert.equal(first[0].body, undefined);
  assert.match((await call('/api/articles/why-beautiful-wedding-ecard')).body.body, /เช็กลิสต์/); assert.equal((await call('/api/config')).body.articles, true);
  const a = { title: 'ทดสอบ', slug: '', summary: '', cover: '', body: 'สั้น' };
  assert.equal((await call('/api/admin/articles', { method: 'POST', body: a })).status, 401); assert.equal((await call('/api/admin/articles')).status, 401);
  const n = (await as(t, '/articles', 'POST', a)).body; assert.match(n.slug, /^article-/); assert.equal(n.status, 'draft');
  assert.equal((await call(`/api/articles/${n.slug}`)).status, 404); assert.equal((await as(t, `/articles/${n.id}/live`, 'POST', { live: true })).status, 400, 'ไม่มีคำโปรยและเนื้อหาสั้น');
  const full = { ...a, slug: 'my-news', summary: 'คำโปรย', body: 'เนื้อหา '.repeat(20) };
  assert.equal((await as(t, `/articles/${n.id}`, 'PUT', full)).status, 200); const up = (await as(t, `/articles/${n.id}/live`, 'POST', { live: true })).body; assert.equal(up.status, 'live'); assert.equal((await call('/api/articles/my-news')).status, 200);
  assert.equal((await as(t, `/articles/${n.id}`, 'PUT', { ...full, slug: 'other' })).status, 409, 'ลิงก์ที่ส่งไปแล้วต้องไม่เสีย');
  assert.equal((await as(t, '/articles', 'POST', { ...full })).status, 409); assert.equal((await as(t, '/articles', 'POST', { ...full, slug: 'x y' })).status, 400); assert.equal((await as(t, '/articles', 'POST', { ...full, slug: 'c', cover: '//evil.test/a.jpg' })).status, 400);
  await as(t, `/articles/${n.id}/live`, 'POST', { live: false }); assert.equal((await call('/api/articles/my-news')).status, 404);
  const again = (await as(t, `/articles/${n.id}/live`, 'POST', { live: true })).body; assert.equal(again.published_at, up.published_at, 'ขึ้นใหม่ใช้วันเดิม');
  assert.equal((await as(t, '/articles', 'POST', { ...full, slug: 'long', body: 'ก'.repeat(40000) })).status, 201, 'บทความยาวเต็มที่ต้องบันทึกได้'); assert.equal((await as(t, '/articles', 'POST', { ...full, slug: 'long2', body: 'ก'.repeat(40001) })).status, 400);
  const up2 = (b, type) => call('/api/admin/articles/images', { method: 'POST', type, body: b, headers: { authorization: `Bearer ${t}` } });
  const im = await up2(PNG, 'image/png'); assert.equal(im.status, 201); assert.match(im.body.path, /^\/files\/articles\/[0-9a-f]{32}\.png$/); assert.equal((await fetch(base + im.body.path)).status, 200); assert.equal((await up2(Buffer.from('<svg onload=alert(1)>'), 'image/png')).status, 400);
  assert.equal((await as(t, `/articles/${n.id}`, 'DELETE')).status, 200); assert.equal((await as(t, `/articles/${n.id}`)).status, 404);
});

test('รีวิว: ตัวอย่างหายเมื่อมีรีวิวจริง ลูกค้าเขียนได้หลังส่งการ์ด และขึ้นเว็บเมื่อผู้ดูแลอนุมัติ', async () => {
  const t = await boss('boss', MY); let pub = (await call('/api/reviews')).body; assert.equal(pub.sample, true); assert.ok(pub.list.length >= 3 && pub.list.every((r) => r.sample));
  const c = await make({ v: 1, skin: 'zoo', text }); const mine = (method, body) => call(`/api/cards/${c.id}/review`, { method, body, key: c.key }); const ok = { name: 'ภูมิ & มะลิ', rating: 5, body: 'แขกชอบมาก เปิดดูกันทั้งบ้าน' };
  await as(t, '/settings', 'PUT', { free: false }); assert.equal((await mine('PUT', ok)).status, 409, 'ยังไม่ส่งการ์ด'); await as(t, '/settings', 'PUT', { free: true }); await publish(c, 'review-card'); assert.equal((await call(`/api/cards/${c.id}/review`, { method: 'PUT', body: ok })).status, 403);
  for (const bad of [{ ...ok, rating: 6 }, { ...ok, body: 'ดี' }, { ...ok, status: 'live' }]) assert.equal((await mine('PUT', bad)).status, 400);
  assert.equal((await mine('PUT', ok)).body.review.status, 'wait'); assert.equal((await call('/api/reviews')).body.sample, true, 'ยังไม่อนุมัติ ห้ามขึ้น');
  assert.equal((await call('/api/admin/reviews')).status, 401); const row = (await as(t, '/reviews')).body.list[0]; assert.equal(row.customer, true); assert.equal(row.skin, 'zoo'); assert.equal(row.card_id, undefined);
  const set = { name: row.name, skin: row.skin, rating: 5, body: row.body, status: 'live', sample: false }; assert.equal((await as(t, `/reviews/${row.id}`, 'PUT', { ...set, sample: true })).status, 400); assert.equal((await as(t, `/reviews/${row.id}`, 'PUT', set)).status, 200);
  pub = (await call('/api/reviews')).body; assert.equal(pub.sample, false); assert.deepEqual(pub.list.map((r) => r.name), ['ภูมิ & มะลิ']);
  await mine('PUT', { ...ok, body: 'แก้ข้อความใหม่อีกครั้ง' }); assert.equal((await call('/api/reviews')).body.sample, true, 'แก้แล้วต้องรอตรวจใหม่');
  const n = (await as(t, '/reviews', 'POST', { ...set, name: 'รีวิวจาก LINE' })).body; assert.equal((await call('/api/reviews')).body.list[0].name, 'รีวิวจาก LINE'); assert.equal((await as(t, `/reviews/${n.id}`, 'DELETE')).status, 200);
  assert.ok((await as(t, '/history')).body.list.some((x) => x.action === 'review.delete')); assert.equal((await mine('DELETE')).body.review, null);
});

test('ช่วงทดลอง: ต้องรีวิวก่อนได้ลิงก์ กี่ดาวก็ผ่าน ห้องเกมเปิดได้แต่ติดรีวิวไว้', async () => {
  const t = await boss('boss', MY); const settings = await import('../src/services/settings.js'); const mode = (free) => settings.save({ free }, async () => {}); await mode(true); assert.equal((await call('/api/config')).body.review_first, true); const read = async (x) => (await call(`/api/cards/${x.id}`, { key: x.key })).body;
  const c = await make(); let r = await publishNow(c, 'first-review'); assert.deepEqual([r.status, r.body.error.code], [409, 'review_first']); assert.equal((await call('/api/public/first-review')).status, 404);
  assert.equal((await reviewIt(c, { rating: 0 })).status, 400); assert.equal((await reviewIt(c, { rating: 1, body: 'ยังไม่ค่อยชอบสีของธีม' })).status, 200, 'ดาวเดียวก็ต้องผ่าน');
  r = await publishNow(c, 'first-review'); assert.deepEqual([r.status, r.body.due], [200, false]); assert.equal((await as(t, '/reviews')).body.list.find((x) => x.body === 'ยังไม่ค่อยชอบสีของธีม').trial, true);
  const g = await make(); r = await publishNow(g, 'room-first', { room: true }); assert.deepEqual([r.status, r.body.due, (await read(g)).due], [200, true, true]);
  await mode(false); assert.equal((await read(g)).due, false, 'ปิดช่วงทดลองแล้วไม่บังคับ'); assert.equal((await call('/api/config')).body.review_first, false); await mode(true);
  await reviewIt(g); assert.equal((await read(g)).due, false); await call(`/api/cards/${g.id}/review`, { method: 'DELETE', key: g.key }); assert.equal((await read(g)).due, false, 'ลบรีวิวทีหลังแล้วไม่ล็อกย้อนหลัง');
  assert.equal((await publishNow(g, 'room-first')).status, 200, 'การ์ดที่มีลิงก์แล้วไม่ถูกบังคับซ้ำ');
});

test('บทความที่มากับระบบ: รูปมีจริง ลิงก์ข้ามบทความไม่เสีย และเผยแพร่ซ้ำได้', async () => {
  const [rows] = await pool.query('SELECT slug, summary, cover, body FROM articles'); const slugs = new Set(rows.map((r) => r.slug)); const web = new URL('../../frontend/public', import.meta.url).pathname; const { existsSync } = await import('node:fs');
  for (const r of rows.filter((x) => x.cover.startsWith('/articles/'))) {
    for (const [, p] of `![](${r.cover})\n${r.body}`.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) assert.ok(existsSync(web + p), `${r.slug} ${p}`);
    for (const [, to] of r.body.matchAll(/\]\(\/articles\/([a-z0-9-]+)\)/g)) assert.ok(slugs.has(to), `${r.slug} -> ${to}`);
    assert.ok(r.summary && r.body.length > 50 && !/\*\*\s|<\w/.test(r.body.replace(/\*\*[^*]+\*\*/g, '')), r.slug);
  }
});

test('บทความ: แบ่งหน้า และค้นภาษาไทยได้แม้พิมพ์ติดกันหรือพิมพ์ผิด', async () => {
  const get = async (o) => (await call(`/api/articles?${new URLSearchParams(o)}`)).body; const top = async (q) => { const r = await get({ q }); return [r.list[0]?.slug, r.near]; }; const thai = 'thai-wedding-tradition-origins'; const card = 'why-beautiful-wedding-ecard';
  assert.deepEqual(await top('สินสอด'), [thai, false]); assert.deepEqual(await top('ที่มาขันหมาก'), [thai, false], 'พิมพ์ติดกันไม่เว้นวรรค'); { const [hit, fuzzy] = await top('E-CARD'); assert.ok([card, 'how-to-create-wedding-ecard', 'why-choose-jq-wedding'].includes(hit) && !fuzzy, `ค้นตัวพิมพ์ใหญ่ต้องเจอบทความเรื่องการ์ด ได้ ${hit}`); } assert.deepEqual(await top('ชุดเจ้าสาว'), ['how-to-choose-wedding-dress', false]); assert.deepEqual(await top('อาหารงานแต่ง'), ['wedding-catering-budget', false]); assert.deepEqual(await top('สินสวด'), [thai, true], 'พิมพ์ผิด'); assert.deepEqual(await top('รดนํ้าสังข์'), [thai, false], 'สระอำแยกตัว');
  const hit = (await get({ q: 'มงคลแฝด' })).list[0]; assert.match(hit.bit, /มงคลแฝด/); assert.equal(hit.body, undefined); assert.equal((await get({ q: 'รถไถนาเดินตาม' })).total, 0); assert.deepEqual((await get({ q: '%' })).list.map((x) => x.slug).sort(), ['wedding-budget-planning', 'wedding-catering-budget'], 'เจอเฉพาะเรื่องที่เขียนเครื่องหมายนี้ให้คนอ่าน ไม่ใช่ทุกเรื่อง'); assert.equal((await get({ q: '_' })).total, 0);
  const { index, find } = await import('../src/utils/find.js'); assert.equal(find([index({ title: 'a', summary: '', body: 'x (.*) y' })], '(.*)').list.length, 1, 'อักขระพิเศษไม่ทำให้ล้ม');
  for (let i = 1; i <= 21; i += 1) await pool.query("INSERT INTO articles (slug, title, summary, body, status, published_at) VALUES (?, ?, 'หน้า', 'แบ่งหน้า', ?, '2020-01-01')", [`p-${i}`, `ตัวอย่าง ${i}`, i === 21 ? 'draft' : 'live']);
  const all = []; const first = await get({ page: 1 }); for (let n = 1; n <= first.pages; n += 1) all.push(...(await get({ page: n })).list.map((a) => a.slug)); assert.equal(all.length, first.total); assert.equal(new Set(all).size, first.total, 'ไม่ซ้ำไม่ขาด'); assert.ok(!all.includes('p-21'), 'ร่างไม่หลุด');
  assert.deepEqual([(await get({ page: 999 })).list.length, (await get({ page: '-1' })).page, (await get({ page: 'x' })).page], [0, 1, 1]); await pool.query("DELETE FROM articles WHERE slug LIKE 'p-%'");
});

test('ลบบัญชี LINE: ต้องลบการ์ดก่อน ลบแล้วหลุดทุกเครื่อง', async () => {
  const enter = async () => (await call('/api/auth/line/exchange', { method: 'POST', body: { code: (await login('Uleave')).to.split('#login=')[1], verifier: 'v'.repeat(40) } })).body.token;
  const [t, t2] = [await enter(), await enter()]; const bye = (x) => call('/api/me', { method: 'DELETE', headers: { authorization: `Bearer ${x}` } }); const c = await make();
  assert.equal((await call('/api/me', { method: 'DELETE' })).status, 401); await call(`/api/cards/${c.id}/claim`, { method: 'POST', key: c.key, headers: { 'x-session': t } });
  assert.equal((await bye(t)).body.error.code, 'has_cards'); assert.equal((await call(`/api/cards/${c.id}`, { method: 'DELETE', key: c.key })).status, 200);
  assert.equal((await bye(t)).status, 200); assert.equal((await bye(t2)).status, 401); assert.equal((await pool.query("SELECT COUNT(*) n FROM users WHERE line_sub = 'Uleave'"))[0][0].n, 0);
});

test('ป้าย HOT: นับจากการ์ดที่ส่งแขกจริง ยอดน้อยไม่ติด และร้านเลือกเองได้', async () => {
  const t = await boss('boss', MY); const settings = await import('../src/services/settings.js'); const hot = async () => (await call('/api/config')).body.hot; const put = (v) => settings.save({ hot: v });
  assert.equal((await as(t, '/settings', 'PUT', { hot: 'zoo,seal' })).status, 200); assert.deepEqual(await hot(), ['zoo', 'seal']); assert.equal((await as(t, '/overview')).body.settings.hot, 'zoo,seal');
  for (const bad of ['zoo,zoo', 'nope', 'zoo,', 'rose,lotus,night,sky,villa,palace,vine', '<b>']) await assert.rejects(settings.save({ hot: bad }), (e) => e.status === 400, bad); assert.deepEqual(await hot(), ['zoo', 'seal']);
  assert.deepEqual((await call('/api/config')).body.popular.slice(0, 2), ['zoo', 'seal'], 'ธีมที่ร้านเลือกขึ้นก่อน'); await put(''); assert.deepEqual(await hot(), []);
  const ids = []; const add = async (skin, i, live) => { const id = `hot${skin}${i}`.padEnd(16, 'x').slice(0, 16); ids.push(id); await pool.query('INSERT INTO cards (id, edit_hash, slug, draft, published_at) VALUES (?, ?, ?, ?, ?)', [id, 'a'.repeat(64), live ? `hot-${skin}-${i}` : null, JSON.stringify({ skin }), live ? new Date() : null]); };
  for (let i = 0; i < 40; i += 1) await add('palace', i, true); await add('vine', 1, true); for (let i = 0; i < 50; i += 1) await add('coast', i, false);
  const { skinsUsed, forWeb } = await import(`../src/services/settings.js?fresh=${Date.now()}`); await put('auto'); const web = await forWeb(); const list = web.hot; assert.equal(web.popular[0], 'palace'); assert.ok(web.popular.includes('vine')); assert.ok(!web.popular.includes('coast')); assert.equal(list[0], 'palace'); assert.ok(!list.includes('vine'), 'ใบเดียวไม่เรียกว่ามาแรง'); assert.ok(!list.includes('coast'), 'ฉบับร่างไม่นับ'); assert.ok(list.length <= 3); assert.equal((await skinsUsed()).find((r) => r.skin === 'palace').n, 40);
  await pool.query('DELETE FROM cards WHERE id IN (?)', [ids]); await settings.save({ hot: 'auto' }, async () => {});
});

test('สถานที่จาก Google: ได้ชื่อพร้อมที่อยู่ key ไม่หลุด หยุดเมื่อครบโควตา และล่มแล้วลูกค้าพิมพ์ต่อได้', async () => {
  const ask = (q) => call('/api/places', { method: 'POST', body: { q } }); assert.equal((await call('/api/config')).body.places, false); assert.deepEqual((await ask('โรงแรม')).body, { list: [] });
  const t = await boss('boss', MY); await (await import('../src/services/settings.js')).save({ maps_key: 'gm-secret', maps_daily: 3 }); const o = await call('/api/admin/overview', { headers: auth(t) }); assert.equal(o.body.settings.maps_key, true); assert.ok(!JSON.stringify(o.body).includes('gm-secret')); assert.equal((await call('/api/config')).body.places, true);
  mapAnswer = () => Response.json({ suggestions: [{ placePrediction: { structuredFormat: { mainText: { text: 'มหาวิทยาลัยหัวเฉียวเฉลิมพระเกียรติ' }, secondaryText: { text: 'บางพลี สมุทรปราการ ประเทศไทย' } } } }, { queryPrediction: {} }] });
  assert.deepEqual((await ask('มหาวิทยาลัยหัวเฉียว')).body, { list: [{ name: 'มหาวิทยาลัยหัวเฉียวเฉลิมพระเกียรติ', area: 'บางพลี สมุทรปราการ' }] }); assert.equal(mapAsked.key, 'gm-secret'); assert.equal(mapAsked.input, 'มหาวิทยาลัยหัวเฉียว');
  mapAsked = null; await ask('ก'); assert.equal(mapAsked, null, 'ตัวเดียวไม่เสียโควตา');
  mapAnswer = () => { throw new Error('down'); }; assert.deepEqual((await ask('วัด')).body, { list: [] });
  await ask('วัด'); mapAsked = null; assert.deepEqual((await ask('วัด')).body, { list: [] }); assert.equal(mapAsked, null, 'ครบโควตาแล้วต้องไม่ถึง Google');
  const why = async (status, reason) => { mapAnswer = () => Response.json({ error: { details: [{ reason }] } }, { status }); return (await call('/api/admin/places-test', { method: 'POST', headers: auth(t) })).body.error.message; };
  assert.match(await why(400, 'API_KEY_INVALID'), /key ไม่ถูกต้อง/); assert.match(await why(403, 'SERVICE_DISABLED'), /Places API/); assert.match(await why(403, 'BILLING_DISABLED'), /บัญชีเรียกเก็บเงิน/);
});

test('ลิงก์แชร์แผนที่: ตามเฉพาะโดเมนของ Google ไม่เป็นทางผ่านไปที่อื่น', async () => {
  const open = (url) => call('/api/places/link', { method: 'POST', body: { url } }); const end = 'https://www.google.com/maps/place/Huachiew/data=!4m2';
  HOP = { 'https://maps.app.goo.gl/ok': end, 'https://maps.app.goo.gl/eu': `https://consent.google.com/ml?continue=${encodeURIComponent(end)}`, 'https://maps.app.goo.gl/in': 'http://169.254.169.254/latest', 'https://maps.app.goo.gl/out': 'https://evil.test/' };
  assert.equal((await open('https://maps.app.goo.gl/ok')).body.url, end); assert.equal((await open('https://maps.app.goo.gl/eu')).body.url, end); hops = [];
  for (const u of ['https://maps.app.goo.gl/in', 'https://maps.app.goo.gl/out', 'https://evil.test/', 'http://169.254.169.254/', 'https://goo.gl/other', 'https://maps.app.goo.gl@evil.test/', 'x']) assert.equal((await open(u)).status, 422, u);
  assert.ok(hops.every((h) => h.startsWith('https://maps.app.goo.gl/')), hops.join());
});

test('ค้นเพลง: คำเดิมไม่เสียโควตาซ้ำ ครบแล้วบอกให้ไปค้นเอง key ไม่หลุด', async () => {
  const ask = (q) => call('/api/songs', { method: 'POST', body: { q } }); assert.equal((await call('/api/config')).body.songs, false); assert.deepEqual((await ask('คู่ชีวิต')).body, { list: [], full: true });
  const t = await boss('boss', MY); await (await import('../src/services/settings.js')).save({ yt_key: 'yt-secret', yt_daily: 2 });
  const o = await call('/api/admin/overview', { headers: auth(t) }); assert.equal(o.body.settings.yt_key, true); assert.ok(!JSON.stringify(o.body).includes('yt-secret')); assert.equal((await call('/api/config')).body.songs, true);
  songAnswer = () => Response.json({ items: [{ id: { videoId: 'abcdefghi-_' }, snippet: { title: 'คู่ชีวิต &quot;Cocktail&quot; &amp; เพื่อน', channelTitle: 'Cocktail' } }, { id: { videoId: '"><script>' }, snippet: {} }] });
  const want = { list: [{ k: 'yt', id: 'abcdefghi-_', title: 'คู่ชีวิต "Cocktail" & เพื่อน', by: 'Cocktail' }] }; songAsked = [];
  assert.deepEqual((await ask('คู่ชีวิต  Cocktail')).body, want); assert.deepEqual((await ask('คู่ชีวิต cocktail ')).body, want); assert.equal(songAsked.length, 1, 'คำเดิมต้องไม่ถามซ้ำ'); assert.equal(songAsked[0].key, 'yt-secret'); assert.ok(!songAsked[0].url.includes('yt-secret')); assert.match(songAsked[0].url, /videoEmbeddable=true/);
  songAnswer = () => Response.json({ error: { errors: [{ reason: 'quotaExceeded' }] } }, { status: 403 }); assert.deepEqual((await ask('เพลงสอง')).body, { list: [], full: true });
  songAsked = []; assert.deepEqual((await ask('เพลงสาม')).body, { list: [], full: true }); assert.equal(songAsked.length, 0, 'ครบโควตาแล้วต้องไม่ถึง Google');
  const r = await call('/api/admin/songs-test', { method: 'POST', headers: auth(t) }); assert.match(r.body.error.message, /โควตาฟรี/);
});

test('เพลงจากลิงก์: รับเฉพาะ YouTube, SoundCloud และ Spotify ถามชื่อเพลงให้ และเก็บลงการ์ดได้', async () => {
  const name = (body) => call('/api/songs/name', { method: 'POST', body }); songAsked = []; songAnswer = () => Response.json({ title: 'Flickermood by Forss', author_name: 'Forss' });
  assert.deepEqual((await name({ k: 'sc', id: 'forss/flickermood' })).body, { k: 'sc', id: 'forss/flickermood', title: 'Flickermood', by: 'Forss' });
  for (const b of [{ k: 'yt', id: 'https://evil.test' }, { k: 'zz', id: 'abcdefghijk' }, { k: 'up', id: `${'a'.repeat(32)}.mp3` }, { k: 'sc', id: '../x' }, { k: 'sp', id: 'user/abc' }, {}]) assert.equal((await name(b)).status, 422); assert.equal(songAsked.length, 1);
  songAnswer = () => new Response('', { status: 404 }); assert.match((await name({ k: 'sc', id: 'a/b' })).body.error.message, /ไม่พบเพลง/);
  songAnswer = () => new Response('', { status: 401 }); assert.match((await name({ k: 'yt', id: 'abcdefghijk' })).body.error.message, /ไม่ให้เล่นบนเว็บอื่น/);
  songAnswer = () => { throw new Error('down'); }; assert.equal((await name({ k: 'sc', id: 'artist/song' })).body.title, '');
  const { draftSchema } = await import('../src/services/draft.js'); const ok = (song) => draftSchema.safeParse({ v: 1, song: { title: 'ก', by: '', ...song }, text: { th: {}, en: {} } }).success;
  assert.ok(ok({ k: 'yt', id: 'abcdefghijk', at: 60 })); assert.ok(!ok({ k: 'yt', id: '"onload=x' })); assert.ok(ok({ k: 'up', id: `${'a'.repeat(32)}.mp3`, at: 45 })); assert.ok(ok({ k: 'sp', id: 'track/' + 'a'.repeat(22) })); assert.ok(!ok({ k: 'up', id: '../../etc/passwd.mp3' })); assert.ok(!ok({ k: 'up', id: `${'a'.repeat(32)}.mp3`, at: -1 }));
});

test('อัปโหลดเพลง: ดูจากเนื้อไฟล์ เก็บแค่ไม่กี่ไฟล์ ไม่ลบเพลงที่การ์ดใช้อยู่ และคนอื่นใส่ไม่ได้', async () => {
  const c = await make(); const file = (n, head = [0x49, 0x44, 0x33]) => Buffer.concat([Buffer.from(head), Buffer.alloc(2000, n)]); const up = (body, key = c.key, type = 'audio/mpeg') => call(`/api/cards/${c.id}/song`, { method: 'POST', key, body, type });
  assert.equal((await up(file(1), 'x'.repeat(30))).status, 403); assert.equal((await up(file(1, [1, 2, 3]))).status, 400); assert.equal((await up(Buffer.from('<html>'))).status, 400); assert.ok((await up(Buffer.alloc(13e6, 1))).status === 413);
  const m4a = await up(file(9, [0, 0, 0, 32, 0x66, 0x74, 0x79, 0x70]), c.key, 'audio/mp4'); assert.match(m4a.body.id, /\.m4a$/); assert.match((await up(file(8, [0xff, 0xfb]))).body.id, /\.mp3$/);
  const a = await up(file(1)); assert.equal(a.status, 201); const song = { k: 'up', id: a.body.id, title: 'เพลงของเรา', by: '' };
  assert.equal((await call(`/api/cards/${c.id}`, { method: 'PUT', key: c.key, body: { rev: c.rev, draft: { v: 1, song, text: { th: { name1: 'ก', name2: 'ข' }, en: {} } } } })).status, 200);
  for (const n of [2, 3, 4, 5]) assert.equal((await up(file(n))).status, 201);
  const get = (id) => fetch(`${base}/files/${c.id}/${id}`, { headers: { range: 'bytes=0-9' } }); const g = await get(a.body.id); assert.equal(g.status, 206); assert.match(g.headers.get('content-type'), /audio\/mpeg/); assert.equal((await get(m4a.body.id)).status, 404);
});
