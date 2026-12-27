/* แปลงเนื้อหาบทความเป็นชิ้น ๆ ไม่สร้าง HTML เลย React เป็นคนวาด จึงฝังโค้ดผ่านบทความไม่ได้ */
const safe = (u) => (/^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(u) ? u : null);
/** ข้อความในบรรทัด: **หนา** และ [คำ](ลิงก์) */
export function inline(s) {
  const out = []; let at = 0;
  for (const m of s.matchAll(/\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > at) out.push(s.slice(at, m.index)); at = m.index + m[0].length;
    out.push(m[1] ? { b: m[1] } : safe(m[3]) ? { a: m[2], to: m[3] } : m[2]);
  }
  if (at < s.length) out.push(s.slice(at)); return out;
}
/** บรรทัดว่างคั่นย่อหน้า ## หัวข้อ ### หัวข้อย่อย - รายการ 1. ลำดับ > คำพูด ![คำบรรยาย](รูป) */
export function blocks(text) {
  const out = []; let open = null; const add = (kind, item) => { if (open?.kind === kind) open.items.push(item); else { open = { kind, items: [item] }; out.push(open); } };
  for (const raw of String(text ?? '').split('\n')) {
    const l = raw.trim(); let m;
    if (!l) open = null;
    else if ((m = l.match(/^(#{2,3})\s+(.+)/))) { open = null; out.push({ kind: m[1].length === 2 ? 'h2' : 'h3', text: m[2], id: `h-${out.length}` }); }
    else if ((m = l.match(/^!\[([^\]]*)\]\((\/(?!\/)[\w./-]+)\)$/))) { open = null; out.push({ kind: 'img', alt: m[1], src: m[2] }); }
    else if ((m = l.match(/^[-•]\s+(.+)/))) add('ul', m[1]);
    else if ((m = l.match(/^\d+[.)]\s+(.+)/))) add('ol', m[1]);
    else if ((m = l.match(/^>\s?(.+)/))) add('quote', m[1]);
    else add('p', l);
  }
  return out;
}
/** นาทีที่ใช้อ่าน ภาษาไทยไม่เว้นวรรคคำ จึงนับจากตัวอักษร */
export const minutes = (text) => Math.max(1, Math.round(String(text ?? '').replace(/\s/g, '').length / 900));
