import { z } from 'zod';
import { AppError } from '../errors.js';

/* โครงวิดีโอพรีเซนเทชัน (ยังไม่เปิดใช้: ไม่มีเส้นทาง API และไม่มีหน้าเว็บเรียก) แผนและข้อที่ยังไม่ตกลงอยู่ใน docs/video.md
   หลัก: ใช้ฉากจากต้นแบบให้มากที่สุด เรียก AI เฉพาะฉากที่ต้องเห็นหน้า หรือคำตอบที่ไม่มีในคลังฉาก */
export const RETAKES = 3; // แก้ได้ 3 รอบ รอบละ 1 ฉาก

const id = z.string().regex(/^[a-z0-9-]{1,40}$/);
const scene = z.discriminatedUnion('kind', [
  z.strictObject({ id, kind: z.literal('stock'), seconds: z.number().positive().max(60) }), // ใช้คลิปต้นแบบตรง ๆ
  z.strictObject({ id, kind: z.literal('face'), seconds: z.number().positive().max(10) }), // สร้างจากรูปบ่าวสาว
  z.strictObject({ id, kind: z.literal('answer'), seconds: z.number().positive().max(10), question: id }), // เปลี่ยนตามคำตอบ
]);
export const templateSchema = z.strictObject({
  id, name: z.string().trim().min(1).max(80),
  questions: z.array(z.strictObject({ id, ask: z.string().trim().min(1).max(120), choices: z.array(z.strictObject({ id, label: z.string().trim().min(1).max(60) })).max(30) })).max(20),
  scenes: z.array(scene).min(1).max(60),
}).superRefine((t, c) => {
  const uniq = (a, path) => { if (new Set(a.map((x) => x.id)).size !== a.length) c.addIssue({ code: 'custom', path: [path], message: 'รหัสซ้ำกัน' }); };
  uniq(t.scenes, 'scenes'); uniq(t.questions, 'questions');
  const asks = new Set(t.questions.map((q) => q.id)); t.scenes.forEach((s, i) => { if (s.kind === 'answer' && !asks.has(s.question)) c.addIssue({ code: 'custom', path: ['scenes', i], message: 'ไม่มีคำถามนี้' }); });
});

/** เลือกที่มาของแต่ละฉาก  answers: { คำถาม: { choice } | { text } }  library: รหัสคลิปในคลังแบบ "คำถาม/ตัวเลือก" */
export function plan(template, answers, library = new Set()) {
  return template.scenes.map((s) => {
    if (s.kind === 'stock') return { scene: s.id, from: 'template', ai: false };
    if (s.kind === 'face') return { scene: s.id, from: 'face', ai: true };
    const q = template.questions.find((x) => x.id === s.question); const a = answers[s.question]; const pick = q.choices.find((x) => x.id === a?.choice); const text = pick?.label ?? a?.text?.trim();
    if (!text) throw new AppError(400, 'unanswered', `ตอบคำถาม “${q.ask}” ก่อน`);
    const clip = pick && `${q.id}/${pick.id}`; return clip && library.has(clip) ? { scene: s.id, from: 'library', clip, ai: false } : { scene: s.id, from: 'prompt', text: text.slice(0, 200), ai: true };
  });
}

/** ตรวจก่อนสร้างฉากซ้ำ คืนจำนวนรอบที่เหลือ แก้ตัวหนังสือ เพลง หรือรูปนิ่งไม่ต้องผ่านตรงนี้เพราะไม่ใช้ AI */
export function retake(shots, sceneId, used) {
  if (!shots.find((s) => s.scene === sceneId)?.ai) throw new AppError(400, 'not_ai', 'ฉากนี้มาจากต้นแบบ เลือกฉากอื่น');
  if (used >= RETAKES) throw new AppError(409, 'no_retakes', `ใช้สิทธิ์แก้ครบ ${RETAKES} รอบแล้ว ยังแก้ตัวหนังสือและรูปได้`);
  return RETAKES - used - 1;
}
