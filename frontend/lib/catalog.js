import { STORY, THEMES } from './themes.js';

/* คลังธีมของหน้าเลือกธีม: ค้น กรอง แบ่งหน้าที่เซิร์ฟเวอร์ มือถือลูกค้าจึงโหลดทีละหน้า ไม่ว่ามีกี่ธีม */
export const PER = 12;
export const CATS = [['garden', 'สวนดอกไม้'], ['thai', 'พิธีไทย'], ['night', 'เย็นและกลางคืน'], ['sea', 'ทะเลและท้องฟ้า'], ['luxe', 'หรูหรา']];

// คนพิมพ์ตกวรรณยุกต์หรือเว้นวรรคไม่เหมือนกันบ่อย ตัดออกทั้งสองฝั่งก่อนเทียบ
export const norm = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[\u0e47-\u0e4e]|[^\p{L}\p{N}\p{M}]/gu, '');
const cutter = new Intl.Segmenter('th', { granularity: 'word' });
const NOISE = new Set(['ธีม', 'theme', 'การ์ด', 'สี', 'แบบ', 'งาน', 'แต่ง', 'แต่งงาน', 'งานแต่ง', 'งานแต่งงาน', 'โทน', 'ที่', 'และ', 'the'].map(norm));
const useful = (words) => words.map(norm).filter((w) => w && !NOISE.has(w));
const pairs = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
const seen = new WeakMap();
const index = (t) => { if (!seen.has(t)) { const tags = (t.tags ?? []).map(norm); const label = CATS.filter(([k]) => t.cats?.includes(k)).map(([, n]) => n); seen.set(t, { name: norm(t.name), tags, more: norm([...label, t.tone, t.fit, t.line].filter(Boolean).join(' ')) }); } return seen.get(t); };
const score = (x, w) => (x.name.startsWith(w) ? 100 : x.name.includes(w) ? 60 : x.tags.includes(w) ? 40 : x.tags.some((g) => g.includes(w)) ? 30 : x.more.includes(w) ? 10 : 0);
const total = (x, words) => { let n = 0; for (const w of words) { const s = score(x, w); if (!s) return 0; n += s; } return n; };
const rank = (list, f) => list.map((t) => [f(index(t)), t]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, t]) => t);

/** คืน { list, near } near = ไม่มีตรงตัว จึงให้ชื่อที่ใกล้เคียงแทน */
export function search(list, q) {
  const words = useful(q.split(/\s+/)); if (!words.length) return { list, near: false };
  const hit = rank(list, (x) => total(x, words)); if (hit.length) return { list: hit, near: false };
  // ภาษาไทยเขียนติดกัน "สวนสีชมพู" ต้องตัดเป็นคำก่อน
  const cut = useful([...cutter.segment(q)].filter((s) => s.isWordLike).map((s) => s.segment)); const split = cut.length && cut.every((w) => w.length > 1) ? rank(list, (x) => total(x, cut)) : [];
  if (split.length) return { list: split, near: false };
  // นับคู่อักษรไม่ซ้ำ ไม่งั้นพิมพ์มั่ว "zzzz" จะไปตรงกับ "jazz"
  const ask = [...new Set(pairs(words.join('')))]; const like = ask.length > 1 ? rank(list, (x) => { const has = new Set([x.name, ...x.tags].flatMap(pairs)); const n = ask.filter((p) => has.has(p)).length / ask.length; return n >= 0.6 ? n : 0; }) : [];
  return { list: like, near: like.length > 0 };
}

export function browse(all, { q = '', cat = '', page = 1 } = {}) {
  const text = String(q).trim().slice(0, 60); const kind = CATS.some(([k]) => k === cat) ? cat : '';
  const r = search(kind ? all.filter((t) => t.cats?.includes(kind)) : all, text);
  const pages = Math.max(1, Math.ceil(r.list.length / PER)); const at = Math.min(pages, Math.max(1, Math.trunc(Number(page)) || 1));
  return {
    list: r.list.slice((at - 1) * PER, at * PER).map(({ id, name, cats = [] }) => ({ id, name, kind: CATS.find(([k]) => k === cats[0])?.[1] ?? '' })),
    total: r.list.length, page: at, pages, near: r.near, q: text, cat: kind,
    cats: CATS.filter(([k]) => all.some((t) => t.cats?.includes(k))).map(([id, name]) => ({ id, name })),
  };
}
export const CATALOG = THEMES.map((t) => ({ ...t, tone: STORY[t.id]?.tone, fit: STORY[t.id]?.fit }));
/** ธีมในหน้าแนะนำ: หมวดเดียวกันมาก่อน */
export const related = (t, n = 5) => THEMES.filter((x) => x.id !== t.id).map((x) => [x.cats.filter((c) => t.cats.includes(c)).length, x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);
