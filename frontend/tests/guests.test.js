import assert from 'node:assert/strict';
import test from 'node:test';
import { csv, rows, tsv } from '../lib/guests.js';

const at = '2026-12-28T05:30:00.000Z';
test('รวมคนตอบรับกับคนเช็กอิน ชื่อซ้ำไม่ถูกยุบ และคนที่ไม่ได้ตอบก็อยู่ในรายชื่อ', () => {
  const r = rows([{ name: 'พี่ต้น', going: true, guests: 2, note: '' }, { name: 'คุณ สมชาย', going: true, guests: 1, note: 'ยินดีด้วย' }, { name: 'สมชาย', going: false, guests: 1, note: '' }], [{ name: 'ลุงชัย', guests: 1, note: '', at }, { name: 'สมชาย', guests: 3, note: 'รักกันนาน ๆ', at }]);
  assert.equal(r.length, 4); assert.deepEqual(r.map((x) => [x[0], x[1], x[3], x[4]]), [['สมชาย', 'ไม่มา', 'มาแล้ว', 3], ['คุณ สมชาย', 'มา', '', ''], ['พี่ต้น', 'มา', '', ''], ['ลุงชัย', 'ไม่ได้ตอบ', 'มาแล้ว', 1]]);
  assert.match(r[0][5], /12:30/, 'เวลาไทย');
});
test('ไฟล์เปิดใน Excel แล้วภาษาไทยไม่เพี้ยน และชื่อแขกรันเป็นสูตรไม่ได้', () => {
  const r = rows([], [{ name: '=HYPERLINK("x")', guests: 1, note: 'บรรทัด\nใหม่, "ดี"', at }]); const c = csv(r); assert.equal(c.charCodeAt(0), 0xfeff);
  assert.ok(c.includes(`"'=HYPERLINK(""x"")"`)); assert.ok(c.includes('"บรรทัด ใหม่, ""ดี"""')); assert.equal(c.trim().split('\r\n').length, 2); assert.equal(tsv(r).split('\n').length, 2);
});
