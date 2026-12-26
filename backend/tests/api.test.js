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
