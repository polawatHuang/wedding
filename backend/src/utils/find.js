/* ค้นข้อความไทย ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงต้องตัดคำก่อน และเผื่อพิมพ์ผิดหรือพิมพ์ติดกัน */
const cut = new Intl.Segmenter('th', { granularity: 'word' });
const SKIP = new Set('ที่ ของ และ หรือ การ ความ เป็น คือ ให้ ได้ ใน จาก กับ มี ไป มา ว่า แล้ว ไหม อะไร ยังไง อย่างไร ทำไม ต้อง จะ ก็ ตาม กัน เรา คุณ นี้ นั้น the a an of and or to in for is'.split(' '));
/** สระอำบางแป้นพิมพ์แยกเป็นสองตัว ต้องรวมก่อนเทียบ ความยาวอาจเปลี่ยน จึงใช้ข้อความที่ปรับแล้วทั้งตอนค้นและตอนแสดง */
export const tidy = (s) => String(s ?? '').normalize('NFC').replace(/\u0e4d([\u0e48-\u0e4b]?)\u0e32/g, '$1\u0e33').replace(/([\u0e48-\u0e4b])\u0e4d\u0e32/g, '$1\u0e33').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
const low = (s) => tidy(s).toLowerCase();
export const words = (q) => { const all = [...new Set([...cut.segment(low(q))].filter((x) => x.isWordLike).map((x) => x.segment))]; const good = all.filter((w) => !SKIP.has(w)); return (good.length ? good : all).slice(0, 10); };
/** เนื้อหาบทความเป็นข้อความล้วน ตัดเครื่องหมาย รูป และลิงก์ออก */
export const plain = (s) => tidy(String(s ?? '').replace(/^!\[.*$/gm, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*(#{2,3}|[-•>]|\d+[.)])\s+/gm, '').replace(/\*\*/g, ''));
export const index = (a) => { const { body, ...head } = a; const text = plain(body); return { head, text, set: new Set([...cut.segment(low(`${a.title} ${a.summary} ${text}`))].map((x) => x.segment)), t: low(a.title), s: `${low(a.summary)} ${String(a.slug ?? '').replace(/-/g, ' ')}`, h: low((String(body).match(/^#{2,3}\s.+$/gm) || []).join(' ')), b: text.toLowerCase() }; };

/** หาช่วงใน text ที่ใกล้ q ที่สุด คืน [จำนวนตัวที่ต่าง, ช่วงที่เจอ] */
function near(q, text) {
  let prev = Array.from({ length: q.length + 1 }, (_, i) => i); let from = Array(q.length + 1).fill(0); let best = [Infinity, 0, 0];
  for (let j = 1; j <= text.length; j += 1) {
    const now = [0]; const start = [j];
    for (let i = 1; i <= q.length; i += 1) {
      const swap = prev[i - 1] + (q[i - 1] !== text[j - 1]); const miss = now[i - 1] + 1; const more = prev[i] + 1; const m = Math.min(swap, miss, more);
      now[i] = m; start[i] = m === swap ? (i === 1 ? j - 1 : from[i - 1]) : m === miss ? start[i - 1] : from[i];
    }
    if (now[q.length] < best[0]) best = [now[q.length], start[q.length], j]; prev = now; from = start;
  }
  return [best[0], text.slice(best[1], best[2]).trim()];
}
const MARK = /[\u0e31\u0e33-\u0e3a\u0e45-\u0e4e]/;
/** ตัดข้อความช่วงที่มีคำค้นอยู่ด้วยกันมากที่สุด ไม่เริ่มกลางสระหรือวรรณยุกต์ */
function around(d, hits) {
  let at = -1; let most = 0;
  for (const w of hits) for (let i = d.b.indexOf(w), k = 0; i >= 0 && k < 20; i = d.b.indexOf(w, i + 1), k += 1) { const near = d.b.slice(Math.max(0, i - 20), i + 120); const n = hits.filter((x) => near.includes(x)).length; if (n > most) { most = n; at = i; } }
  if (at < 0) return '';
  let a = Math.max(0, at - 40); const gap = d.text.lastIndexOf(' ', at); if (a && gap >= a - 30) a = gap + 1; while (a > 0 && MARK.test(d.text[a])) a -= 1;
  let z = Math.min(d.text.length, a + 170); const end = d.text.indexOf(' ', z); if (end > 0 && end < z + 30) z = end; while (z < d.text.length && MARK.test(d.text[z])) z += 1;
  return `${a ? '…' : ''}${d.text.slice(a, z)}${z < d.text.length ? '…' : ''}`;
}
const count = (s, w) => Math.min(6, s.split(w).length - 1);
/* คำที่ผู้ใช้เว้นวรรคเอง เจอเป็นส่วนหนึ่งของข้อความก็นับ ส่วนคำที่เราตัดให้ต้องเจอเป็นคำเต็ม ไม่งั้น "สินสวด" จะไปเจอ "สิน" ใน "สินทรัพย์" */
function rate(d, q, ws, parts) {
  const has = (x) => d.t.includes(x) || d.s.includes(x) || d.b.includes(x);
  let n = (d.t.includes(q) ? 100 : 0) + (d.s.includes(q) ? 40 : 0) + (d.h.includes(q) ? 30 : 0) + (d.b.includes(q) ? 20 : 0); const full = n > 0; let met = 0;
  for (const w of ws) { const p = (d.t.includes(w) ? 14 : 0) + (d.s.includes(w) ? 6 : 0) + (d.h.includes(w) ? 5 : 0) + count(d.b, w); if (p) met += 1; n += p; }
  const all = full || (parts.length > 0 && parts.every((p) => has(p.s) || p.ws.every((w) => d.set.has(w))));
  return { d, n, all, part: ws.length > 1 && ws.filter((w) => d.set.has(w)).length >= ws.length * 0.7, hits: full ? [q] : [...parts.map((p) => p.s).filter(has), ...ws.filter((w) => w.length > 1)] };
}
/** docs เรียงใหม่ไปเก่า คะแนนเท่ากันจึงได้เรื่องใหม่ก่อน near = ไม่เจอตรง ๆ ผลที่ได้เป็นคำใกล้เคียง */
export function find(docs, raw) {
  const q = low(raw); const ws = words(q); const out = (list, close) => ({ near: close, list: list.sort((x, y) => y.n - x.n).map(({ d, hits }) => ({ ...d.head, bit: around(d, hits), hits })) });
  if (!q) return { near: false, list: [] };
  const parts = q.split(' ').map((x) => ({ s: x, ws: words(x) })).filter((p) => p.ws.length && !SKIP.has(p.s));
  const got = docs.map((d) => rate(d, q, ws, parts)); const all = got.filter((r) => r.all); if (all.length) return out(all, false);
  const most = q.length > 40 ? 0 : Math.floor(q.length / 4);
  const typo = most ? docs.map((d) => { const [miss, hit] = near(q, `${d.t} ${d.s} ${d.h}`); return { d, n: -miss, hits: [hit] }; }).filter((r) => -r.n <= most && r.hits[0].length > 1) : [];
  return typo.length ? out(typo, true) : out(got.filter((r) => r.part), true);
}
