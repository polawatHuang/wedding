import { isOver, till } from '../lib/day.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { facts, plain } from '../lib/facts.js';

const shop = { price: 999, free: true, line: '@jqwedding', signin: true };
const el = (type, ...children) => ({ type, props: { children } });

test('ผู้ช่วยรู้ครบ: ติดต่อ ธีม วิธีใช้ เกม และหน้าเงื่อนไข', () => {
  const t = facts(shop, [['ข้อตกลง', el('main', el('h2', 'หัวข้อ'), el('ul', el('li', 'ราคา ', 999), false && 'x'), el(() => null, 'ท้ายเว็บ'))]]);
  for (const s of ['095-724-9324', '@jqwedding', 'รหัส palace', 'ม่วงวิสทีเรีย', 'หงส์สองตัว', 'รหัส fair', 'ชิงช้าสวรรค์', 'โลมา', 'รายชื่อแขกที่ตอบ', 'ลิงก์แก้ไข', 'โปรเจกเตอร์', 'ไม่นำไปโฆษณา', '- ราคา 999']) assert.ok(t.includes(s), s);
  assert.ok(!t.includes('ท้ายเว็บ')); assert.ok(!/undefined|\[object|null/.test(t)); assert.ok(!/วิดีโอ/.test(t), 'ฟีเจอร์ที่ยังไม่เปิดต้องไม่หลุดไปถึงลูกค้า');
});
test('มี 1,000 ธีม ข้อความยังไม่ยาวเกินที่หลังบ้านรับ', () => {
  const many = Array.from({ length: 1000 }, (_, i) => ({ id: `theme-${i}`, name: `ธีมทดสอบที่ ${i}`, cats: ['garden'] })); const t = facts(shop, [], many); assert.ok(t.includes('theme-999')); assert.ok(t.length < 60000, String(t.length));
});
test('ข้อความจากหน้าเว็บอ่านรู้เรื่อง', () => assert.equal(plain([el('p', 'ก', el('b', 'ข')), el('p', 'ค')]), 'กข\nค\n'));
test('ข้อความในกลุ่มที่ไม่มีแท็กครอบต้องไม่ทำให้อ่านพัง', () => assert.equal(plain(el('p', 'ก', el(Symbol('fragment'), 'ข', el('a', 'ค')))), 'กขค\n'));
test('วันจบช่วงทดลองนับถึงสิ้นวันตามเวลาไทย และบอกลูกค้าเป็น พ.ศ.', () => {
  assert.equal(isOver('2027-01-30', Date.parse('2027-01-30T16:59:59Z')), false); assert.equal(isOver('2027-01-30', Date.parse('2027-01-30T17:00:00Z')), true); assert.equal(isOver(''), false);
  assert.equal(till('2027-01-30').replaceAll('\u00a0', ' '), ' ถึง 30 มกราคม 2570'); assert.equal(till(''), ''); assert.ok(facts({ ...shop, until: '2027-01-30' }, []).includes('30 มกราคม 2570'));
});
