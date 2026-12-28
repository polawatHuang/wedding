export const PER = 10;
/** เลขหน้าที่โชว์: หน้าแรก หน้าสุดท้าย และรอบ ๆ หน้าปัจจุบัน 0 คือช่วงที่ข้ามไป */
export function steps(page, pages) {
  const s = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b); const out = [];
  for (const n of s) { const last = out.at(-1); if (last && n - last === 2) out.push(n - 1); else if (last && n - last > 2) out.push(0); out.push(n); }
  return out;
}
/** แบ่งข้อความเป็นช่วงที่ตรงกับคำค้นและไม่ตรง ให้ React วาดเน้นคำเอง */
export function split(text, hits = []) {
  const w = hits.filter(Boolean).sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!w.length) return [{ s: text }];
  return String(text ?? '').split(new RegExp(`(${w.join('|')})`, 'gi')).map((s, i) => ({ s, on: i % 2 === 1 })).filter((x) => x.s);
}
