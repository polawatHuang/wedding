import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { FRESH_MAX, CATALOG, CATS, PER, PRETTY, browse, fresh, latest, pretty, related } from '../lib/catalog.js';
import { split, steps } from '../lib/pages.js';
import { THEMES } from '../lib/themes.js';

const ids = (o) => browse(CATALOG, o).list.map((t) => t.id);
const many = Array.from({ length: 1000 }, (_, i) => ({ id: `t${i}`, name: `ธีมทดสอบ ${i}`, cats: [CATS[i % CATS.length][0]], tags: i === 777 ? ['ช้างเผือก'] : [] }));

test('ค้นด้วยชื่อ สี สถานที่ และภาษาอังกฤษ', () => {
  { const named = THEMES.filter((t) => t.name.includes('กุหลาบ')).map((t) => t.id); assert.ok(named.includes('rose')); assert.deepEqual(ids({ q: 'กุหลาบ' }).slice(0, named.length).sort(), named.sort(), 'ธีมที่มีคำนี้ในชื่อต้องขึ้นก่อนธีมที่แค่มีดอกกุหลาบ'); } assert.deepEqual(ids({ q: 'ชุดไทย' }), ['lotus']); assert.deepEqual(ids({ q: 'Night' }), ['night']); assert.ok(ids({ q: 'โบสถ์' }).includes('sky'));
  assert.equal(browse(CATALOG, { q: 'ธีม' }).total, THEMES.length, 'พิมพ์แค่คำว่าธีม ต้องเห็นทั้งหมด');
});
test('ค้นชื่อสี ได้เฉพาะธีมที่สีนั้นเป็นสีหลัก', () => {
  const ids = (q) => { const { pages } = browse(CATALOG, { q }); return Array.from({ length: pages }, (_, i) => browse(CATALOG, { q, page: i + 1 }).list.map((t) => t.id)).flat(); }; assert.deepEqual(ids('เขียว').sort(), ['arch', 'bordeaux', 'cocoa', 'emerald', 'etch', 'euca', 'forest', 'garden', 'gatsby', 'gilt', 'glass', 'ivy', 'jade', 'olive', 'podere', 'satin']); assert.deepEqual(ids('สีเขียวเข้ม').sort(), ids('เขียว').sort());
  for (const [q, h] of [['ฟ้า', 'ฟ้า'], ['สีชมพู', 'ชมพู'], ['แดง', 'แดง'], ['ม่วง', 'ม่วง'], ['ครีม', 'ครีม']]) for (const id of ids(q)) assert.ok(THEMES.find((t) => t.id === id).hues.includes(h), `${q} ได้ ${id} ทั้งที่ไม่ใช่สีหลัก`);
  for (const t of THEMES) assert.ok(t.hues?.length && t.hues.length <= 3, `${t.id} ไม่ได้บอกสีหลัก`); assert.ok(ids('สวนสีชมพู').length, 'สีคู่กับคำอื่นยังเจอ');
});
test('ตกวรรณยุกต์ เขียนติดกัน หรือสะกดผิดเล็กน้อยก็เจอ', () => {
  assert.equal(ids({ q: 'วิลลา' })[0], 'villa'); assert.ok(ids({ q: 'สวนสีชมพู' }).includes('rose')); const r = browse(CATALOG, { q: 'กุหราบ' }); assert.equal(r.near, true); assert.ok(r.list.slice(0, THEMES.filter((t) => t.name.includes('กุหลาบ')).length).some((t) => t.id === 'rose'));
  assert.equal(browse(CATALOG, { q: 'zzzzqq' }).total, 0);
});
test('หมวดกับคำค้นใช้พร้อมกันได้ หมวดที่ไม่มีจริงถือว่าทั้งหมด', () => {
  for (const [k] of CATS) assert.ok(ids({ cat: k }).length, k); assert.deepEqual(ids({ cat: 'thai', q: 'บัว' }), ['lotus']); assert.equal(ids({ cat: 'thai', q: 'วิลล่า' }).length, 0); assert.equal(browse(CATALOG, { cat: '<b>' }).total, THEMES.length);
});
test('1000 ธีม: แบ่งหน้าครบไม่ซ้ำ หน้าเกินไม่พัง และค้นเร็ว', () => {
  const all = new Set(); const { pages } = browse(many); assert.equal(pages, Math.ceil(1000 / PER)); for (let p = 1; p <= pages; p += 1) browse(many, { page: p }).list.forEach((t) => all.add(t.id)); assert.equal(all.size, 1000);
  assert.equal(browse(many, { page: 9999 }).page, pages); for (const p of ['-3', 'x', '0', null]) assert.equal(browse(many, { page: p }).page, 1);
  assert.equal(browse(many, { q: 'ช้างเผือก' }).list[0].id, 't777'); const t = performance.now(); for (let i = 0; i < 20; i += 1) browse(many, { q: 'หาไม่เจอแน่นอน' }); assert.ok((performance.now() - t) / 20 < 100);
});
test('ทุกธีมในคลังใช้ได้จริง: มีตัวการ์ด ภาพปก และเซิร์ฟเวอร์รับ', () => {
  const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'); const code = fs.readdirSync(new URL('../public/studio/', import.meta.url)).filter((f) => /^(themes|worlds\d*)\.js$/.test(f)).map((f) => read(`../public/studio/${f}`)).join('\n'); const allow = read('../../backend/src/services/draft.js').match(/SKINS = \[(.*?)\]/)[1];
  for (const t of THEMES) { assert.ok(new RegExp(`\\b${t.id}: \\{ (film|...flat)|neo\\('${t.id}'`).test(code), `${t.id} ไม่มีในตัวการ์ด`); assert.ok(allow.includes(`'${t.id}'`), `${t.id} เซิร์ฟเวอร์ไม่รับ`); assert.ok(fs.existsSync(new URL(`../public/shots/${t.id}-hero.webp`, import.meta.url)), `${t.id} ไม่มีภาพปก`); assert.ok(t.cats.length && t.cats.every((c) => CATS.some(([k]) => k === c)), `${t.id} หมวดผิด`); }
  assert.equal(related(THEMES[0]).length, 5);
  // ขนาดช่องภาพคู่บ่าวสาวบนหน้าขายต้องตรงกับไฟล์ ไม่งั้นตัวละครโดนตัดผิดช่อง
  const sets = read('../public/studio/doll.js'); for (const t of THEMES) { const m = sets.match(new RegExp(`\\b${t.id}: \\{ n: (\\d+), cols: (\\d+), w: (\\d+), h: (\\d+)`)); if (m) assert.deepEqual([t.n, t.cols, t.w, t.h], m.slice(1).map(Number), `${t.id} ขนาดภาพคู่ไม่ตรง`); }
});

test('บทความ: เลขหน้าย่อถูก และเน้นคำค้นโดยข้อความไม่หาย', () => {
  assert.deepEqual(steps(1, 2), [1, 2]); assert.deepEqual(steps(5, 9), [1, 0, 4, 5, 6, 0, 9]); assert.deepEqual(steps(3, 5), [1, 2, 3, 4, 5]); assert.deepEqual(steps(4, 6), [1, 2, 3, 4, 5, 6]);
  const t = 'สินสอด (คือ) E-Card'; const x = split(t, ['e-card', '(คือ)']); assert.equal(x.map((p) => p.s).join(''), t); assert.deepEqual(x.filter((p) => p.on).map((p) => p.s), ['(คือ)', 'E-Card']); assert.deepEqual(split(t, []), [{ s: t }]);
});

test('ธีมสวยที่สุดขึ้นก่อนทั้งหน้าแรกและในหมวด ธีมที่ยังไม่จัดลำดับตามหลังหน้าแรก', () => {
  assert.deepEqual([...PRETTY].sort(), THEMES.map((t) => t.id).sort(), 'ลำดับต้องมีครบทุกธีม ไม่ซ้ำ'); assert.deepEqual(ids({}), PRETTY.slice(0, PER)); assert.deepEqual(ids({ page: 2 }), PRETTY.slice(PER, PER * 2));
  for (const [k] of CATS) { const got = ids({ cat: k }); assert.deepEqual(got, PRETTY.filter((id) => got.includes(id)), k); }
  const doll = THEMES.filter((t) => t.n).map((t) => t.id); assert.ok(doll.length); assert.deepEqual(PRETTY.slice(-doll.length).sort(), doll.sort(), 'ธีมตัวละคร 3D ต้องอยู่หลังธีมรูปคนทั้งหมด');
  assert.equal(pretty([{ id: 'brandnew' }, ...CATALOG])[PER].id, 'brandnew');
});
test('ปุ่ม NEW ใหม่สุดขึ้นก่อน วันเดียวกันดูลำดับที่เพิ่ม และทุกธีมมีวันที่', () => {
  for (const t of THEMES) assert.match(t.added, /^20\d\d-\d\d-\d\d$/, t.id); assert.equal(browse(CATALOG, { cat: 'new', now: Date.parse(`${CATALOG[0].added}T12:00:00+07:00`) }).list[0].id, THEMES.at(-1).id);
  const d = latest(THEMES).map((t) => t.added); assert.deepEqual(d, [...d].sort().reverse()); assert.deepEqual(latest([{ id: 'a', added: '2026-01-02' }, { id: 'b' }, { id: 'c', added: '2026-01-02' }]).map((t) => t.id), ['c', 'a', 'b']);
});
test('ป้าย NEW หมดเองใน 30 วันและไม่ติดทั้งหน้า ป้าย HOT กรองได้ ธีมที่ไม่มีจริงไม่พัง', () => {
  assert.ok(FRESH_MAX < PER, 'ป้าย NEW ห้ามติดทั้งหน้า'); const day = Date.parse(`${CATALOG[0].added}T12:00:00+07:00`); assert.deepEqual(fresh(CATALOG, day), CATALOG.slice(0, FRESH_MAX).map((t) => t.id)); const every = [1, 2, 3, 4].flatMap((page) => browse(CATALOG, { now: day, page }).list); assert.deepEqual(every.filter((t) => t.tags.includes('new')).map((t) => t.id).sort(), fresh(CATALOG, day).sort()); assert.equal(fresh(CATALOG, day + 31 * 864e5).length, 0);
  const up = CATALOG[0].id, o = { hot: [up, 'ghost'], now: day }; const r = browse(CATALOG, { ...o, cat: 'pop' }); assert.deepEqual(r.list.map((t) => t.id), [up]); assert.deepEqual(browse(CATALOG, { ...o, popular: ['zoo', 'rose', 'ghost', 'velvet'], cat: 'pop' }).list.map((t) => t.id), ['zoo', 'rose', 'velvet'], 'เรียงตามความนิยม ไม่ใช่วันที่'); assert.deepEqual(r.list[0].tags, ['hot', 'new']); assert.equal(browse(CATALOG, { ...o, cat: 'new' }).total, FRESH_MAX);
  const none = browse(CATALOG, { cat: 'pop', now: day + 31 * 864e5 }); assert.equal(none.total, THEMES.length, 'ไม่มีป้ายแล้วลิงก์เก่าต้องเห็นทั้งหมด'); assert.deepEqual(none.tags, []);
});

test('ทุกธีมมีรายชื่อรูปโหลดล่วงหน้า รูปย่อ และแผ่นฟิล์มไม่หนักเกินไป', () => {
  const here = (f) => new URL(`../public/${f}`, import.meta.url); const hints = JSON.parse(fs.readFileSync(new URL('../lib/hints.json', import.meta.url), 'utf8'));
  for (const { id } of THEMES) { assert.ok(hints[id]?.length, `${id} ยังไม่มีใน hints.json รัน tools/render3d/hints.js`); assert.ok(fs.existsSync(here(`shots/${id}-hero-s.webp`)), `${id} ไม่มีรูปย่อ รัน tools/render3d/light.py thumb`); }
  for (const [id, list] of Object.entries(hints)) for (const u of list) assert.ok(fs.existsSync(here(`studio/${u}`)), `${id}: ไม่มีไฟล์ ${u}`);
});
