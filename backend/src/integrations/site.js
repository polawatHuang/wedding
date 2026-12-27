import { z } from 'zod';

/** ความรู้ของผู้ช่วย AI อ่านจากหน้าเว็บของเราเอง (/facts.json) จำไว้ 5 นาที
    เว็บล่มหรือยังไม่อัปเดต ใช้ชุดล่าสุดที่เคยอ่านได้ ไม่เคยอ่านได้เลยคืน null ให้ใช้ข้อมูลสำรองในโค้ด */
const shape = z.object({ text: z.string().min(200).max(60000), themes: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,40}$/), name: z.string().min(1).max(80) })).max(5000) });
const TTL = 5 * 60e3; let last = null; let next = 0; let busy = null;
async function read(url) {
  try { const r = await fetch(`${url}/facts.json`, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error(String(r.status)); last = shape.parse(await r.json()); next = Date.now() + TTL; } catch (e) { console.error('facts', e.name); next = Date.now() + 30e3; }
}
export async function knowledge(url) {
  if (!url) return null;
  if (Date.now() > next) { busy ??= read(url).finally(() => { busy = null; }); if (!last) await busy; } // มีของเดิมแล้วตอบก่อน อ่านใหม่ข้างหลัง
  return last;
}
export const forget = () => { last = null; next = 0; };
