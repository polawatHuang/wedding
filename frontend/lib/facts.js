import { CATALOG, CATS } from './catalog.js';
import { GETS, HOW, SERVICES, VOWS } from './sell.js';
import { NAME, OWNER, faq, tel } from './site.js';
import { STORY } from './themes.js';

/* ความรู้ของผู้ช่วย AI รวมจากข้อมูลชุดเดียวกับที่หน้าเว็บใช้ แก้เว็บแล้วผู้ช่วยรู้ตามเอง */

/** ดึงข้อความจากหน้าที่เขียนด้วย JSX ข้ามส่วนประกอบย่อย (เช่น ท้ายเว็บ) ที่ไม่ใช่เนื้อหา */
export function plain(n) {
  if (n == null || typeof n === 'boolean') return ''; if (typeof n !== 'object') return String(n); if (Array.isArray(n)) return n.map(plain).join('');
  const { type, props } = n; if (typeof type !== 'string' && typeof type !== 'symbol') return '';
  const t = plain(props.children); return type === 'li' ? `- ${t}\n` : /^(h\d|p|ul)$/.test(String(type)) ? `${t}\n` : t;
}
const FULL = 40; // เกินนี้บอกแค่ชื่อกับหมวด ไม่งั้นข้อความยาวจนตอบช้าและแพง
export const theme = (t, i) => {
  const kind = CATS.filter(([k]) => t.cats?.includes(k)).map(([, n]) => n).join(', '); const s = STORY[t.id];
  return i < FULL && s ? `- ${t.name} (รหัส ${t.id}) หมวด ${kind} | โทนสี ${s.tone} | เหมาะกับ ${s.fit} | ตอนเปิด: ${s.scene} | นับถอยหลัง: ${s.count} | ตอบรับ: ${s.reply}` : `- ${t.name} (รหัส ${t.id}) หมวด ${kind}`;
};
export function facts(s, pages, list = CATALOG) {
  const part = (h, rows) => `## ${h}\n${Array.isArray(rows) ? rows.map((x) => `- ${x}`).join('\n') : rows}`;
  return [
    part('ร้านและการติดต่อ', [`${NAME} ผู้ติดต่อ ${OWNER.name}`, `LINE ${s.line} (สะดวกที่สุด ส่งรูปหรือลิงก์มาให้ดูได้)`, `โทร ${tel(OWNER.phone)}`, `อีเมล ${OWNER.email}`, ...(s.social || []).map((x) => x.join(' '))]),
    part('บริการ', SERVICES.map(([n, l]) => `${n}: ${l.join(' / ')}`)), part('ทุกอย่างที่ได้ในแพ็กเกจเดียว', GETS.map(([n, l]) => `${n}: ${l.join(' / ')}`)), part('คำสัญญา', VOWS.map((x) => x.join(': '))),
    part(`ธีมทั้งหมด ${list.length} ธีม`, list.map(theme).join('\n')), part('วิธีใช้', HOW), part('คำถามที่พบบ่อย', faq(s).map(([q, a]) => `${q} ตอบ: ${a}`)), ...pages.map(([h, el]) => part(h, plain(el).trim())),
  ].join('\n\n');
}
