import { api, cardPage, html, origin } from '../../lib/page.js';

export const dynamic = 'force-dynamic';

/** หน้าทำการ์ด: ใส่สองชื่อแล้วแก้ได้เลย ถ้ามาจากหน้าขายชื่อและธีมตามมาด้วย */
export async function GET(req) {
  const o = origin(req);
  return html(await cardPage({ card: { mode: 'edit', api: api() }, title: 'การ์ดแต่งงานออนไลน์ของคุณสองคน | JQ Wedding สมุทรปราการ', description: 'ใส่ชื่อสองคน เปิดซองดูการ์ดของคุณ แล้วแตะแก้ได้ทุกจุด', image: `${o}/studio/og/rose.jpg`, url: `${o}/create` }));
}
