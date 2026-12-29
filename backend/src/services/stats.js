import { z } from 'zod';
import { AppError } from '../errors.js';
import * as repo from '../repositories/stats.js';

export const SOURCES = ['direct', 'card', 'partner', 'google', 'facebook', 'instagram', 'tiktok', 'line', 'other'];
export const sourceOf = (v) => (SOURCES.includes(v) ? v : 'direct');
const thai = (ms) => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
// ลำดับที่ลูกค้าเดิน: เข้าเว็บ (scroll เลื่อนหน้าแรกพ้นจอแรก demo เปิดการ์ดตัวอย่าง) เข้าหน้าเลือกธีม ใส่ชื่อ เข้าหน้าแก้ แก้ครั้งแรก เปิดหน้าส่ง เปิดหน้าจ่าย
const HITS = ['visit', 'scroll', 'demo', 'pick', 'named', 'start', 'change', 'share', 'pay'];
/** หน้าที่นับ รับเฉพาะชื่อในรายการ คนนอกจึงยัดข้อมูลขยะเข้ามาไม่ได้ */
export const PAGES = ['home', 'demo', 'theme', 'preview', 'pick', 'names', 'seal', 'edit', 'share', 'my', 'games', 'services', 'reviews', 'articles', 'article', 'about', 'contact', 'legal'];
const hitSchema = z.strictObject({ step: z.enum(HITS), source: z.enum(SOURCES) });
/** เบราว์เซอร์ส่งมาไม่เกินวันละครั้งต่อขั้น เก็บเฉพาะยอดรวม ไม่มี IP หรือรหัสเครื่อง */
export async function hit(body) { const r = hitSchema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', 'ข้อมูลไม่ถูกต้อง'); await repo.hit(thai(Date.now()), r.data.step, r.data.source); }

const viewSchema = z.union([z.strictObject({ page: z.enum(PAGES), prev: z.enum(['', ...PAGES]), first: z.boolean() }), z.strictObject({ page: z.enum(PAGES), secs: z.number().int().min(1).max(1800), more: z.boolean() })]);
/** เปิดหน้า { page, prev, first } หรือออกจากหน้า { page, secs, more } more = กลับมาอยู่หน้าเดิมต่อ ไม่นับเป็นรอบใหม่ */
export async function view(body) {
  const r = viewSchema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', 'ข้อมูลไม่ถูกต้อง'); const v = r.data; const d = thai(Date.now());
  await ('secs' in v ? repo.stay(d, v.page, v.more ? 0 : 1, v.secs) : repo.view(d, v.page, v.prev, v.first ? 1 : 0));
}
function perPage(rows, stays) {
  const time = new Map(stays.map((r) => [r.page, Number(r.n) ? Math.round(Number(r.secs) / Number(r.n)) : 0])); const m = new Map();
  for (const r of rows) { const p = m.get(r.page) ?? { page: r.page, views: 0, people: 0, secs: time.get(r.page) ?? 0, next: [] }; p.views += Number(r.views); p.people += Number(r.people); m.set(r.page, p); }
  for (const r of rows) if (r.prev && r.prev !== r.page) m.get(r.prev)?.next.push({ page: r.page, n: Number(r.views) });
  return [...m.values()].map((p) => ({ ...p, next: p.next.sort((a, b) => b.n - a.n), left: Math.max(0, p.views - p.next.reduce((n, x) => n + x.n, 0)) })).sort((a, b) => b.people - a.people || b.views - a.views);
}

export async function report(v) {
  const days = [1, 7, 30, 90].includes(Number(v)) ? Number(v) : 30; const list = Array.from({ length: days }, (_, i) => thai(Date.now() - (days - 1 - i) * 864e5)); const from = list[0];
  const [visits, published, paid, daily, pages, stays, [since]] = await Promise.all([repo.visits(from), repo.published(from), repo.paid(from), repo.perDay(from), repo.pages(from), repo.stays(from), repo.firstPageDay()]);
  const row = Object.fromEntries(SOURCES.map((s) => [s, { source: s, ...Object.fromEntries(HITS.map((k) => [k, 0])), paid: 0, published: 0, baht: 0 }]));
  const put = (rows, key) => rows.forEach((r) => { row[sourceOf(r.source)][key ?? r.step] += Number(r.n); });
  put(visits); put(published, 'published'); put(paid, 'paid'); paid.forEach((r) => { row[sourceOf(r.source)].baht += Number(r.baht); });
  const sources = Object.values(row).filter((r) => r.paid || r.published || HITS.some((k) => r[k]));
  const total = Object.fromEntries([...HITS, 'paid', 'published', 'baht'].map((k) => [k, sources.reduce((n, r) => n + r[k], 0)]));
  const by = new Map(daily.map((r) => [r.d, r]));
  return { days, total, since: since?.d ?? null, pages: perPage(pages, stays), sources: sources.sort((a, b) => b.baht - a.baht || b.visit - a.visit), daily: list.map((d) => ({ d, n: Number(by.get(d)?.n ?? 0), baht: Number(by.get(d)?.baht ?? 0) })) };
}
