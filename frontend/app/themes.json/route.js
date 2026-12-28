import { CATALOG, browse } from '../../lib/catalog.js';

export const dynamic = 'force-dynamic';
// ป้าย HOT เป็นของแถม หลังบ้านช้าหรือล่ม ลูกค้ายังต้องเลือกธีมได้ตามปกติ
let tag = { hot: [], popular: [] }; let at = 0; let busy;
async function ask() {
  try { const r = await fetch(`${(process.env.API_URL || '').replace(/\/$/, '')}/api/config`, { cache: 'no-store', signal: AbortSignal.timeout(2500) }); if (r.ok) { const c = await r.json(); const list = (v) => (Array.isArray(v) ? v : []); tag = { hot: list(c.hot), popular: list(c.popular) }; } } catch { /* ใช้ค่าล่าสุดที่จำไว้ */ }
  at = Date.now(); busy = null; return tag;
}
// ลูกค้าหลายคนเข้าพร้อมกันรอคำตอบเดียวกัน ไม่ถามหลังบ้านซ้ำ
const tags = () => (Date.now() - at < 6e4 ? tag : (busy ??= ask()));
/** หน้าเลือกธีมเรียกทีละหน้า: ?q=คำค้น&cat=หมวด หรือ pop หรือ new&page=หน้า */
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  return Response.json(browse(CATALOG, { q: q.get('q') ?? '', cat: q.get('cat') ?? '', page: q.get('page') ?? 1, ...(await tags()) }), { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300' } });
}
