import { api } from './page.js';

/** รีวิวเป็นส่วนเสริมของหน้าแรก หลังบ้านรุ่นเก่าหรือล่มอยู่ก็แค่ไม่แสดง */
export async function reviews() {
  try { const r = await fetch(`${api()}/api/reviews`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) }); return r.ok ? await r.json() : null; } catch { return null; }
}
