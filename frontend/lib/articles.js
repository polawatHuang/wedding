import { api } from './page.js';
import { PER } from './pages.js';

/** รูปที่อัปโหลดอยู่บนหลังบ้าน ส่วนรูปอื่นอยู่กับหน้าเว็บ */
export const picture = (p, base = api()) => (p?.startsWith('/files/') ? base + p : p);
/** หลังบ้านรุ่นเก่ายังไม่มีบทความ ให้ถือว่าว่างไว้ก่อน แต่ถ้าล่มให้ล้มไปเลย Next จะเสิร์ฟหน้าเดิมต่อ */
async function get(path) {
  try {
    const r = await fetch(`${api()}/api/articles${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (r.status === 404) return null; if (!r.ok) throw new Error(`articles ${r.status}`); return await r.json();
  } catch (e) { if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV !== 'production') return null; throw e; }
}
export const articles = async () => (await get(''))?.list ?? [];
/** รายการทีละหน้า หลังบ้านรุ่นเก่าส่งมาทั้งหมด จึงตัดหน้าเองและยังไม่เปิดช่องค้นหา */
export async function shelf(page) {
  const r = (await get(`?page=${page}`)) ?? { list: [] }; if (r.pages) return { ...r, find: true };
  return { list: r.list.slice((page - 1) * PER, page * PER), pages: Math.max(1, Math.ceil(r.list.length / PER)), find: false };
}
export const article = (slug) => (/^[a-z0-9-]{1,80}$/.test(slug) ? get(`/${slug}`) : null);
export const thaiDay = (d) => new Date(d).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'long', year: 'numeric' });
