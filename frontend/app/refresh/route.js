import { revalidatePath, revalidateTag } from 'next/cache';

/* ผู้ดูแลบันทึกตั้งค่าแล้วหน้า /admin เรียกมาที่นี่ ทุกหน้าจะทิ้งของที่จำไว้และอ่านราคากับวันสิ้นสุดใหม่ทันที
   ถามหลังบ้านก่อนว่าเป็นผู้ดูแลจริง ไม่งั้นใครก็สั่งล้างซ้ำ ๆ ให้เว็บช้าได้ */
export async function POST(req) {
  const who = req.headers.get('authorization') || ''; if (!/^Bearer \S{20,200}$/.test(who)) return new Response(null, { status: 401 });
  try { const r = await fetch(`${(process.env.API_URL || '').replace(/\/$/, '')}/api/admin/overview`, { headers: { Authorization: who }, cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) return new Response(null, { status: r.status === 401 ? 401 : 502 }); } catch { return new Response(null, { status: 502 }); }
  revalidateTag('shop', { expire: 0 }); revalidatePath('/', 'layout'); return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
