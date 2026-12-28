/* รายชื่อแขกสำหรับดาวน์โหลด รวมคนที่ตอบรับกับคนที่มาจริงไว้ในตารางเดียว */
const norm = (s) => s.replace(/^(คุณ|นาย|นางสาว|นาง|น\.ส\.)\s*/, '').replace(/\s+/g, '').toLowerCase();
export const clock = (d) => new Date(d).toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' });
const when = (d) => `${new Date(d).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' })} ${clock(d)}`;
export const HEAD = ['ชื่อ', 'ตอบรับในการ์ด', 'จำนวนที่แจ้ง', 'เช็กอิน', 'จำนวนที่มาจริง', 'เวลาเช็กอิน', 'คำอวยพร'];
/** จับคู่ด้วยชื่อ ชื่อซ้ำกันจับทีละคู่ คนละคนจึงไม่ถูกยุบรวม */
export function rows(replies = [], arrived = []) {
  const left = [...arrived].reverse();
  const out = [...replies].reverse().map((r) => {
    const i = left.findIndex((x) => norm(x.name) === norm(r.name)); const c = i < 0 ? null : left.splice(i, 1)[0];
    return [r.name, r.going ? 'มา' : 'ไม่มา', r.going ? r.guests : 0, c ? 'มาแล้ว' : '', c ? c.guests : '', c ? when(c.at) : '', [r.note, c?.note].filter(Boolean).join(' / ')];
  });
  return [...out, ...left.map((c) => [c.name, 'ไม่ได้ตอบ', '', 'มาแล้ว', c.guests, when(c.at), c.note || ''])];
}
// ชื่อที่ขึ้นต้นด้วย = + - @ ถูก Excel อ่านเป็นสูตร ใส่ ' นำหน้าให้เป็นข้อความธรรมดา
const safe = (v) => (typeof v === 'string' && /^[\s]*[=+\-@]/.test(v) ? `'${v}` : String(v)).replace(/[\r\n\t]+/g, ' ');
/** BOM ทำให้ Excel อ่านภาษาไทยถูก */
export const csv = (list) => `\ufeff${[HEAD, ...list].map((r) => r.map((v) => `"${safe(v).replaceAll('"', '""')}"`).join(',')).join('\r\n')}\r\n`;
/** วางลง Google Sheets ได้ทันที */
export const tsv = (list) => [HEAD, ...list].map((r) => r.map(safe).join('\t')).join('\n');
