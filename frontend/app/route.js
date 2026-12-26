import { api, cardPage, html, origin } from '../lib/page.js';

export const dynamic = 'force-dynamic';

/** หน้าแรก: ใส่สองชื่อแล้วทำการ์ดได้เลย */
export async function GET(req) {
  const o = origin(req);
  return html(await cardPage({ card: { mode: 'edit', api: api() }, title: 'การ์ดแต่งงานออนไลน์ของคุณสองคน', description: 'ใส่ชื่อสองคน เปิดซองดูการ์ดของคุณ แล้วแตะแก้ได้ทุกจุด', image: `${o}/studio/og/rose.jpg`, url: `${o}/` }));
}
