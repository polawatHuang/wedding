import assert from 'node:assert/strict';
import test from 'node:test';
import { blocks, inline, minutes } from '../lib/markup.js';

test('บทความ: แปลงหัวข้อ รายการ รูป และคำพูดครบ', () => {
  const b = blocks('ย่อหน้า\nบรรทัดสอง\n\n## หัวข้อ\n- ก\n- ข\n\n1. หนึ่ง\n> พูด\n![รูป](/files/articles/a.jpg)');
  assert.deepEqual(b.map((x) => x.kind), ['p', 'h2', 'ul', 'ol', 'quote', 'img']); assert.equal(b[0].items.length, 2); assert.deepEqual(b[2].items, ['ก', 'ข']); assert.equal(minutes(''), 1);
});
test('บทความ: ลิงก์และรูปที่รันโค้ดหรือดึงจากที่อื่นไม่ทำงาน', () => {
  assert.deepEqual(inline('ดู [ที่นี่](javascript:alert) **นี้**'), ['ดู ', 'ที่นี่', ' ', { b: 'นี้' }]); assert.deepEqual(inline('[ก](//evil.test)'), ['ก']); assert.deepEqual(inline('[ก](/games)'), [{ a: 'ก', to: '/games' }]);
  for (const s of ['![x](https://evil.test/a.png)', '![x](//evil.test/a.png)', '<img src=x onerror=alert(1)>']) assert.equal(blocks(s)[0].kind, 'p', s);
});
