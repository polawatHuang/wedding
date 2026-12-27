import assert from 'node:assert/strict';
import test from 'node:test';
import { plan, retake, templateSchema } from '../src/services/video.js';

const T = templateSchema.parse({ id: 'demo', name: 'ตัวอย่าง', questions: [{ id: 'met', ask: 'เจอกันครั้งแรกที่ไหน', choices: [{ id: 'school', label: 'โรงเรียน' }, { id: 'sea', label: 'ทะเล' }] }],
  scenes: [{ id: 'open', kind: 'stock', seconds: 8 }, { id: 'smile', kind: 'face', seconds: 6 }, { id: 'first', kind: 'answer', seconds: 6, question: 'met' }] });

test('วิดีโอ: คำตอบที่มีในคลังไม่เรียก AI คำตอบอื่นเรียก', () => {
  const lib = new Set(['met/school']); const from = (a) => plan(T, { met: a }, lib).map((s) => s.from);
  assert.deepEqual(from({ choice: 'school' }), ['template', 'face', 'library']);
  assert.deepEqual(from({ choice: 'sea' }), ['template', 'face', 'prompt']);
  assert.deepEqual(from({ text: 'งานหนังสือ' }), ['template', 'face', 'prompt']);
  assert.throws(() => plan(T, {}, lib), /เจอกันครั้งแรกที่ไหน/);
});
test('วิดีโอ: แก้ได้ 3 รอบ เฉพาะฉากที่ AI สร้าง', () => {
  const s = plan(T, { met: { choice: 'sea' } }); assert.deepEqual([0, 1, 2].map((n) => retake(s, 'smile', n)), [2, 1, 0]);
  assert.throws(() => retake(s, 'smile', 3), /ครบ 3 รอบ/); assert.throws(() => retake(s, 'open', 0), /ต้นแบบ/);
});
test('วิดีโอ: ต้นแบบที่ฉากอ้างคำถามไม่มีจริงใช้ไม่ได้', () => { assert.equal(templateSchema.safeParse({ ...T, questions: [] }).success, false); });
