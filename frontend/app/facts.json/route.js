import { facts } from '../../lib/facts.js';
import { shop } from '../../lib/site.js';
import { THEMES } from '../../lib/themes.js';
import Privacy from '../privacy/page.jsx';
import Refund from '../refund/page.jsx';
import Terms from '../terms/page.jsx';

export const revalidate = 300;
/** หลังบ้านมาอ่านไปให้ผู้ช่วย AI เป็นข้อมูลที่อยู่บนเว็บอยู่แล้วทั้งหมด ที่อยู่ผู้ขายอ่านได้ในหน้าข้อตกลง ผู้ช่วยไม่ต้องรู้ */
export async function GET() {
  const s = await shop(); const [terms, refund, privacy] = await Promise.all([Terms(), Refund(), Privacy()]);
  const text = facts(s, [['ข้อตกลง', terms], ['คืนเงิน', refund], ['ข้อมูลส่วนตัว', privacy]]);
  return Response.json({ text: s.seller ? text.replaceAll(s.seller, '') : text, themes: THEMES.map(({ id, name }) => ({ id, name })) }, { headers: { 'X-Robots-Tag': 'noindex' } });
}
