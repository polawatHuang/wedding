import { STORY, THEMES } from './themes.js';

/* คลังธีมของหน้าเลือกธีม: ค้น กรอง แบ่งหน้าที่เซิร์ฟเวอร์ มือถือลูกค้าจึงโหลดทีละหน้า ไม่ว่ามีกี่ธีม */
export const PER = 12;
export const CATS = [['garden', 'สวนดอกไม้'], ['thai', 'พิธีไทย'], ['night', 'เย็นและกลางคืน'], ['sea', 'ทะเลและท้องฟ้า'], ['luxe', 'หรูหรา']];

/* ป้ายบนปก NEW ติดเองตามวันที่ จำกัดจำนวนไม่ให้ทั้งหน้ากลายเป็นของใหม่ HOT มาจากหลังบ้าน */
export const TAGS = [['hot', 'HOT'], ['new', 'NEW']];
const FRESH = 30; export const FRESH_MAX = 6;
export const latest = (list) => list.map((t, i) => [t, i]).sort(([a, i], [b, j]) => (b.added ?? '').localeCompare(a.added ?? '') || j - i).map(([t]) => t);
/* ลำดับที่ลูกค้าเห็นก่อน: ใบที่สวยสะดุดตาและเห็นคู่บ่าวสาวขึ้นหน้าแรก สลับสีไม่ให้ใบข้างกันโทนเดียว ตามด้วยการ์ดซองจดหมาย ธีมตัวละคร 3D อยู่ท้ายสุดเสมอ
   ธีมใหม่ที่ยังไม่ได้จัดลำดับต่อท้ายหน้าแรกให้เอง จะได้ไม่หายไปท้ายสุด */
export const PRETTY = 'velvet mauve gatsby dusk pearl emerald autumn navy ivy locket euca seal mocha folk garden satin candela toile crystal blush terra aisle bordeaux jade keepsake cocoa lily lace vellum arch podere letter etch glass relief olive gilt meadow night palace coast lotus fair vine sky villa rose forest space zoo'.split(' ');
const place = (t) => { const i = PRETTY.indexOf(t.id); return i < 0 ? PER - 0.5 : i; };
export const pretty = (list) => [...list].sort((a, b) => place(a) - place(b));
/** list ต้องเรียงด้วย latest มาแล้ว เรียงซ้ำจะสลับลำดับของวันเดียวกัน */
export const fresh = (list, now = Date.now()) => list.filter((t) => t.added && now - Date.parse(`${t.added}T00:00:00+07:00`) < FRESH * 864e5).slice(0, FRESH_MAX).map((t) => t.id);

// คนพิมพ์ตกวรรณยุกต์หรือเว้นวรรคไม่เหมือนกันบ่อย ตัดออกทั้งสองฝั่งก่อนเทียบ
export const norm = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[\u0e47-\u0e4e]|[^\p{L}\p{N}\p{M}]/gu, '');
const cutter = new Intl.Segmenter('th', { granularity: 'word' });
const NOISE = new Set(['ธีม', 'theme', 'การ์ด', 'สี', 'แบบ', 'งาน', 'แต่ง', 'แต่งงาน', 'งานแต่ง', 'งานแต่งงาน', 'โทน', 'ที่', 'และ', 'the'].map(norm));
const useful = (words) => words.map(norm).filter((w) => w && !NOISE.has(w));
// ค้นด้วยชื่อสี = หาธีมที่สีนั้นเป็นสีหลักจริง ไม่ใช่แค่มีคำนั้นในคำบรรยาย ("เขียวใบไม้อ่อน" ในธีมสีฟ้า)
const HUES = new Map([['เขียว', 'green', 'emerald'], ['ฟ้า', 'blue'], ['น้ำเงิน', 'navy', 'blue', 'กรม'], ['แดง', 'red'], ['ชมพู', 'pink', 'blush'], ['ส้ม', 'orange'], ['ทอง', 'gold'], ['ม่วง', 'purple'], ['ขาว', 'white'], ['ครีม', 'cream', 'beige', 'เบจ'], ['น้ำตาล', 'brown'], ['เหลือง', 'yellow'], ['ดำ', 'black']].flatMap(([h, ...more]) => [h, ...more].map((w) => [w, h])).reduce((m, [w, h]) => m.set(norm(w), [...(m.get(norm(w)) ?? []), h]), new Map()));
const hueOf = (w) => HUES.get(w) ?? HUES.get(w.replace(new RegExp(`^${norm('สี')}|(${['เข้ม', 'อ่อน', 'หม่น'].map(norm).join('|')})$`, 'gu'), ''));
const inHue = (x, hues) => Math.max(0, ...hues.map((h) => (x.hues.includes(h) ? 50 - x.hues.indexOf(h) * 5 : 0)));
const pairs = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
const seen = new WeakMap();
const index = (t) => { if (!seen.has(t)) { const tags = (t.tags ?? []).map(norm); const label = CATS.filter(([k]) => t.cats?.includes(k)).map(([, n]) => n); seen.set(t, { name: norm(t.name), hues: t.hues ?? [], tags, more: norm([...label, t.tone, t.fit, t.line].filter(Boolean).join(' ')) }); } return seen.get(t); };
const score = (x, w) => (x.name.startsWith(w) ? 100 : x.name.includes(w) ? 60 : x.tags.includes(w) ? 40 : x.tags.some((g) => g.includes(w)) ? 30 : x.more.includes(w) ? 10 : 0);
const total = (x, words, hue) => { let n = 0; for (const w of words) { const s = hue.get(w) ? inHue(x, hue.get(w)) : score(x, w); if (!s) return 0; n += s; } return n; };
const rank = (list, f) => list.map((t) => [f(index(t)), t]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, t]) => t);

/** คืน { list, near } near = ไม่มีตรงตัว จึงให้ชื่อที่ใกล้เคียงแทน */
export function search(list, q) {
  const words = useful(q.split(/\s+/)); if (!words.length) return { list, near: false };
  // ไม่มีธีมไหนใช้สีนั้นเป็นหลักเลย จึงกลับไปค้นจากคำบรรยายตามเดิม
  const hues = (ws) => new Map(ws.map((w) => [w, hueOf(w)]).filter(([, h]) => h && list.some((t) => inHue(index(t), h))));
  const hit = rank(list, (x) => total(x, words, hues(words))); if (hit.length) return { list: hit, near: false };
  // ภาษาไทยเขียนติดกัน "สวนสีชมพู" ต้องตัดเป็นคำก่อน
  const cut = useful([...cutter.segment(q)].filter((s) => s.isWordLike).map((s) => s.segment)); const split = cut.length && cut.every((w) => w.length > 1) ? rank(list, (x) => total(x, cut, hues(cut))) : [];
  if (split.length) return { list: split, near: false };
  // ตรงกับชื่อธีมมีน้ำหนักกว่าตรงกับคำค้น
  // นับคู่อักษรไม่ซ้ำ ไม่งั้นพิมพ์มั่ว "zzzz" จะไปตรงกับ "jazz"
  const ask = [...new Set(pairs(words.join('')))]; const like = ask.length > 1 ? rank(list, (x) => { const has = new Set([x.name, ...x.tags].flatMap(pairs)); const n = ask.filter((p) => has.has(p)).length / ask.length; const own = new Set(pairs(x.name)); return n >= 0.6 ? n + ask.filter((p) => own.has(p)).length / ask.length : 0; }) : [];
  return { list: like, near: like.length > 0 };
}

/** all ต้องเรียงใหม่สุดก่อนมาแล้ว (ใช้ติดป้าย NEW) ที่ลูกค้าเห็นเรียงตามความสวย ตอนค้น คำที่ตรงกว่าขึ้นก่อน คะแนนเท่ากันจึงดูความสวย */
export function browse(all, { q = '', cat = '', page = 1, hot = [], popular = hot, now } = {}) {
  const text = String(q).trim().slice(0, 60); const on = { hot: new Set(hot), new: new Set(fresh(all, now)) }; const top = popular.map((id) => all.find((t) => t.id === id)).filter(Boolean);
  // ปุ่มกรอง: ยอดนิยมเรียงตามลำดับจากหลังบ้าน ไม่ใช่วันที่ ไม่มีข้อมูลจริงก็ไม่ขึ้นปุ่ม
  const some = { pop: top, new: all.filter((t) => on.new.has(t.id)) }; const tags = [['pop', 'ยอดนิยม'], ['new', 'NEW']].filter(([k]) => some[k].length);
  const kind = [...CATS, ...tags].some(([k]) => k === cat) ? cat : '';
  const r = search(some[kind] ?? pretty(kind ? all.filter((t) => t.cats?.includes(kind)) : all), text);
  const pages = Math.max(1, Math.ceil(r.list.length / PER)); const at = Math.min(pages, Math.max(1, Math.trunc(Number(page)) || 1));
  return {
    list: r.list.slice((at - 1) * PER, at * PER).map(({ id, name, cats = [] }) => ({ id, name, kind: CATS.find(([k]) => k === cats[0])?.[1] ?? '', tags: TAGS.filter(([k]) => on[k].has(id)).map(([k]) => k) })),
    total: r.list.length, page: at, pages, near: r.near, q: text, cat: kind,
    tags: tags.map(([id, name]) => ({ id, name })), cats: CATS.filter(([k]) => all.some((t) => t.cats?.includes(k))).map(([id, name]) => ({ id, name })),
  };
}
export const CATALOG = latest(THEMES).map((t) => ({ ...t, tone: STORY[t.id]?.tone, fit: STORY[t.id]?.fit }));
/** ธีมในหน้าแนะนำ: หมวดเดียวกันมาก่อน */
export const related = (t, n = 5) => THEMES.filter((x) => x.id !== t.id).map((x) => [x.cats.filter((c) => t.cats.includes(c)).length, x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);
