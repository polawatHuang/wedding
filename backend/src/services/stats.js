import { z } from 'zod';
import { AppError } from '../errors.js';
import * as repo from '../repositories/stats.js';

export const SOURCES = ['direct', 'card', 'partner', 'google', 'facebook', 'instagram', 'tiktok', 'line', 'other'];
export const sourceOf = (v) => (SOURCES.includes(v) ? v : 'direct');
const thai = (ms) => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
const hitSchema = z.strictObject({ step: z.enum(['visit', 'start', 'pay']), source: z.enum(SOURCES) });
/** เบราว์เซอร์ส่งมาไม่เกินวันละครั้งต่อขั้น เก็บเฉพาะยอดรวม ไม่มี IP หรือรหัสเครื่อง */
export async function hit(body) { const r = hitSchema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', 'ข้อมูลไม่ถูกต้อง'); await repo.hit(thai(Date.now()), r.data.step, r.data.source); }

export async function report(v) {
  const days = [7, 30, 90].includes(Number(v)) ? Number(v) : 30; const list = Array.from({ length: days }, (_, i) => thai(Date.now() - (days - 1 - i) * 864e5)); const from = list[0];
  const [visits, published, paid, daily] = await Promise.all([repo.visits(from), repo.published(from), repo.paid(from), repo.perDay(from)]);
  const row = Object.fromEntries(SOURCES.map((s) => [s, { source: s, visit: 0, start: 0, pay: 0, paid: 0, published: 0, baht: 0 }]));
  const put = (rows, key) => rows.forEach((r) => { row[sourceOf(r.source)][key ?? r.step] += Number(r.n); });
  put(visits); put(published, 'published'); put(paid, 'paid'); paid.forEach((r) => { row[sourceOf(r.source)].baht += Number(r.baht); });
  const sources = Object.values(row).filter((r) => r.visit || r.start || r.pay || r.paid || r.published);
  const total = Object.fromEntries(['visit', 'start', 'pay', 'paid', 'published', 'baht'].map((k) => [k, sources.reduce((n, r) => n + r[k], 0)]));
  const by = new Map(daily.map((r) => [r.d, r]));
  return { days, total, sources: sources.sort((a, b) => b.baht - a.baht || b.visit - a.visit), daily: list.map((d) => ({ d, n: Number(by.get(d)?.n ?? 0), baht: Number(by.get(d)?.baht ?? 0) })) };
}
