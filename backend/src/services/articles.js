import { z } from 'zod';
import { AppError } from '../errors.js';
import { keep } from '../integrations/images.js';
import * as repo from '../repositories/articles.js';
import { find, index } from '../utils/find.js';

/* บทความเก็บเป็นข้อความล้วนกับเครื่องหมายง่าย ๆ (## ** - > [ ]( )) หน้าเว็บเป็นคนแปลงเอง จึงไม่มี HTML ให้ฝังโค้ด */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/; const none = () => new AppError(404, 'no_article', 'ไม่พบบทความนี้ อาจถูกลบไปแล้ว');
const schema = z.strictObject({
  title: z.string().trim().min(1, 'ใส่ชื่อบทความก่อน').max(160, 'ชื่อบทความยาวเกิน 160 ตัวอักษร'),
  slug: z.string().trim().toLowerCase().max(80, 'ชื่อลิงก์ยาวเกิน 80 ตัว').refine((s) => !s || SLUG.test(s), 'ชื่อลิงก์ใช้ได้เฉพาะ a-z 0-9 และขีดกลาง'),
  summary: z.string().trim().max(300, 'คำโปรยยาวเกิน 300 ตัวอักษร'), body: z.string().max(40000, 'เนื้อหายาวเกิน 40,000 ตัวอักษร').transform((s) => s.replace(/\r\n?/g, '\n').trim()),
  cover: z.string().trim().max(200).refine((s) => !s || /^\/(?!\/)[\w./-]+$/.test(s), 'รูปหน้าปกต้องอัปโหลดผ่านปุ่มเลือกรูป'),
});
function check(body) { const r = schema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', /[ก-๙]/.test(r.error.issues[0].message) ? r.error.issues[0].message : 'ข้อมูลบทความไม่ครบ ตรวจแล้วบันทึกใหม่'); return r.data; }
const taken = (e) => { if (e.code === 'ER_DUP_ENTRY') throw new AppError(409, 'taken', 'มีบทความใช้ชื่อลิงก์นี้แล้ว ตั้งชื่ออื่น'); throw e; };
const need = async (id) => { const a = /^\d{1,9}$/.test(String(id)) ? await repo.get(Number(id)) : null; if (!a) throw none(); return a; };

export const live = async () => ({ list: await repo.live() });
const PER = 10; let docs; let docsAt = 0;
// เก็บดัชนีไว้ในหน่วยความจำ 1 นาที พิมพ์ทีละตัวจะได้ไม่อ่านฐานข้อมูลทุกครั้ง หลายคนค้นพร้อมกันก็อ่านรอบเดียว
function library() { if (!docs || Date.now() - docsAt > 6e4) { docsAt = Date.now(); docs = repo.liveFull().then((l) => l.map(index)); docs.catch(() => { docs = null; }); } return docs; }
/** ทีละหน้า มี q คือค้นหา ไม่มี q คือทั้งหมดใหม่ไปเก่า */
export async function shelf({ q, page }) {
  const n = /^[1-9]\d{0,3}$/.test(String(page ?? 1)) ? Number(page ?? 1) : 1; const word = typeof q === 'string' ? q.trim().slice(0, 80) : ''; const at = (n - 1) * PER; const pages = (t) => Math.max(1, Math.ceil(t / PER));
  if (word) { const r = find(await library(), word); return { list: r.list.slice(at, at + PER), total: r.list.length, page: n, pages: pages(r.list.length), near: r.near }; }
  const [list, total] = await Promise.all([repo.livePage(at, PER), repo.liveCount()]); return { list, total, page: n, pages: pages(total) };
}
export async function read(slug) { const a = SLUG.test(slug) && slug.length <= 80 ? await repo.liveOne(slug) : null; if (!a) throw none(); return a; }
let any = false; let at = 0;
/** มีบทความให้อ่านแล้วหรือยัง ใช้ซ่อนเมนูตอนยังว่าง ถามฐานข้อมูลไม่เกินนาทีละครั้ง */
export async function has() { if (Date.now() - at > 6e4) { any = await repo.any(); at = Date.now(); } return any; }

/* ---------- ผู้ดูแล ---------- */
export const list = async () => ({ list: await repo.list() });
export const get = need;
const stamp = () => `article-${Date.now().toString(36)}`;
export async function add(body) { const a = check(body); try { return await need(await repo.add({ ...a, slug: a.slug || stamp() })); } catch (e) { return taken(e); } }
export async function save(id, body) {
  const old = await need(id); const a = check(body); a.slug ||= old.slug;
  // เคยเผยแพร่แล้ว ลิงก์อาจอยู่ในแชตลูกค้าหรือใน Google เปลี่ยนแล้วลิงก์เดิมจะเสีย
  if (old.published_at && a.slug !== old.slug) throw new AppError(409, 'slug_locked', 'เผยแพร่แล้ว เปลี่ยนชื่อลิงก์ไม่ได้ เพราะลิงก์ที่ส่งไปแล้วจะเปิดไม่ได้');
  if (old.status === 'live') ready(a); try { await repo.save(old.id, a); docs = null; } catch (e) { taken(e); } return need(id);
}
function ready(a) { if (!a.summary) throw new AppError(400, 'invalid', 'ใส่คำโปรยก่อนเผยแพร่ Google กับ LINE ใช้แสดงใต้ชื่อบทความ'); if (a.body.length < 50) throw new AppError(400, 'invalid', 'เนื้อหาสั้นเกินไป เขียนเพิ่มก่อนเผยแพร่'); }
export async function publish(id, on) { const a = await need(id); if (on) ready(a); await repo.setStatus(a.id, on ? 'live' : 'draft'); at = 0; docs = null; return need(id); }
export async function remove(id) { const a = await need(id); await repo.remove(a.id); at = 0; docs = null; return a; }
export const image = async (buf) => ({ path: `/files/articles/${await keep('articles', buf, 2000)}` });
