import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CATALOG, CATS, PER, browse, related } from '../lib/catalog.js';
import { split, steps } from '../lib/pages.js';
import { THEMES } from '../lib/themes.js';

const ids = (o) => browse(CATALOG, o).list.map((t) => t.id);
const many = Array.from({ length: 1000 }, (_, i) => ({ id: `t${i}`, name: `ธีมทดสอบ ${i}`, cats: [CATS[i % CATS.length][0]], tags: i === 777 ? ['ช้างเผือก'] : [] }));

test('ค้นด้วยชื่อ สี สถานที่ และภาษาอังกฤษ', () => {
  assert.equal(ids({ q: 'กุหลาบ' })[0], 'rose'); assert.deepEqual(ids({ q: 'ชุดไทย' }), ['lotus']); assert.deepEqual(ids({ q: 'Night' }), ['night']); assert.ok(ids({ q: 'โบสถ์' }).includes('sky'));
  assert.equal(browse(CATALOG, { q: 'ธีม' }).total, THEMES.length, 'พิมพ์แค่คำว่าธีม ต้องเห็นทั้งหมด');
});
test('ตกวรรณยุกต์ เขียนติดกัน หรือสะกดผิดเล็กน้อยก็เจอ', () => {
  assert.equal(ids({ q: 'วิลลา' })[0], 'villa'); assert.ok(ids({ q: 'สวนสีชมพู' }).includes('rose')); const r = browse(CATALOG, { q: 'กุหราบ' }); assert.equal(r.near, true); assert.equal(r.list[0].id, 'rose');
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
  const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'); const code = read('../public/studio/themes.js') + read('../public/studio/worlds.js') + read('../public/studio/worlds2.js') + read('../public/studio/worlds3.js'); const allow = read('../../backend/src/services/draft.js').match(/SKINS = \[(.*?)\]/)[1];
  for (const t of THEMES) { assert.ok(new RegExp(`\\b${t.id}: \\{ (film|...flat)`).test(code), `${t.id} ไม่มีในตัวการ์ด`); assert.ok(allow.includes(`'${t.id}'`), `${t.id} เซิร์ฟเวอร์ไม่รับ`); assert.ok(fs.existsSync(new URL(`../public/shots/${t.id}-hero.webp`, import.meta.url)), `${t.id} ไม่มีภาพปก`); assert.ok(t.cats.length && t.cats.every((c) => CATS.some(([k]) => k === c)), `${t.id} หมวดผิด`); }
  assert.equal(related(THEMES[0]).length, 5);
  // ขนาดช่องภาพคู่บ่าวสาวบนหน้าขายต้องตรงกับไฟล์ ไม่งั้นตัวละครโดนตัดผิดช่อง
  const sets = read('../public/studio/doll.js'); for (const t of THEMES) { const m = sets.match(new RegExp(`\\b${t.id}: \\{ n: (\\d+), cols: (\\d+), w: (\\d+), h: (\\d+)`)); if (m) assert.deepEqual([t.n, t.cols, t.w, t.h], m.slice(1).map(Number), `${t.id} ขนาดภาพคู่ไม่ตรง`); }
});

test('บทความ: เลขหน้าย่อถูก และเน้นคำค้นโดยข้อความไม่หาย', () => {
  assert.deepEqual(steps(1, 2), [1, 2]); assert.deepEqual(steps(5, 9), [1, 0, 4, 5, 6, 0, 9]); assert.deepEqual(steps(3, 5), [1, 2, 3, 4, 5]); assert.deepEqual(steps(4, 6), [1, 2, 3, 4, 5, 6]);
  const t = 'สินสอด (คือ) E-Card'; const x = split(t, ['e-card', '(คือ)']); assert.equal(x.map((p) => p.s).join(''), t); assert.deepEqual(x.filter((p) => p.on).map((p) => p.s), ['(คือ)', 'E-Card']); assert.deepEqual(split(t, []), [{ s: t }]);
});
