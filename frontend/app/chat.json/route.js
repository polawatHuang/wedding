import { api } from '../../lib/page.js';
import { faq, shop } from '../../lib/site.js';

export const revalidate = 300;
/** ข้อมูลของผู้ช่วยมุมขวาล่าง โหลดเมื่อเปิดแชตครั้งแรกเท่านั้น */
export async function GET() { const s = await shop(); return Response.json({ api: api(), chat: s.chat, v: s.chatV, line: s.line, qa: faq(s) }); }
