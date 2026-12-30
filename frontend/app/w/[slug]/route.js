import { api, cardPage, html, notice, origin } from '../../../lib/page.js';

export const dynamic = 'force-dynamic';

/** หน้าของแขก */
export async function GET(req, { params }) {
  const { slug } = await params; let r;
  try { r = await fetch(`${api()}/api/public/${encodeURIComponent(slug)}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) }); } catch { r = null; }
  if (r?.status === 404) return notice('ไม่พบการ์ดใบนี้', 'ตรวจลิงก์กับบ่าวสาวอีกครั้ง', 404);
  if (r?.status === 410) return notice('การ์ดใบนี้หมดอายุแล้ว', 'ขอบคุณที่ร่วมเป็นส่วนหนึ่งของวันสำคัญ', 410);
  if (!r?.ok) return notice('เปิดการ์ดไม่ได้ในตอนนี้', 'รอสักครู่แล้วเปิดลิงก์อีกครั้ง', 502);
  const { id, draft } = await r.json(); const t = draft.text.th; const o = origin(req);
  const names = `${t.name1 || 'บ่าว'} & ${t.name2 || 'สาว'}`;
  return html(await cardPage({
    card: { mode: 'guest', api: api(), id, slug, draft }, guest: true, title: `${names} ขอเชิญร่วมงานแต่งงาน`,
    description: [t.date, 'แตะเพื่อเปิดการ์ดเชิญ'].filter(Boolean).join(' · '), image: `${o}/studio/og/${draft.skin || 'rose'}.jpg?v=6`, url: `${o}/w/${slug}`,
  }), 200, 5);
}
