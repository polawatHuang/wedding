import { api } from './page.js';

/** ข้อมูลการ์ดที่ห้องเกมใช้ คืน null เมื่อเปิดไม่ได้ */
export async function roomCard(slug) {
  try {
    const r = await fetch(`${api()}/api/public/${encodeURIComponent(slug)}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (!r.ok) return null;
    const { id, draft: d } = await r.json(); const url = (s) => (s.startsWith('file:') ? `${api()}/files/${id}/${s.slice(5)}` : `/studio/${s}`);
    return { api: api(), slug, a: d.text.th.name1 || 'บ่าว', b: d.text.th.name2 || 'สาว', skin: d.skin || 'rose', dolls: d.dolls || null, photos: (d.photos || [8, 2, 3, 4, 5, 6, 9].map((n) => `assets/photo-${n}.webp`)).map(url) };
  } catch { return null; }
}
