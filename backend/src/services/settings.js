import { z } from 'zod';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { seal, unseal } from '../crypto.js';
import * as repo from '../repositories/accounts.js';

/* ค่าที่ผู้ดูแลแก้ได้จากหน้า /admin ค่าลับเข้ารหัสและไม่ถูกส่งกลับไปหน้าเว็บ */
const SECRET = new Set(['slip2go_secret', 'line_secret']);
const opt = (s) => z.union([z.literal(''), s]);
const schema = z.strictObject({
  price: z.coerce.number().int().min(1).max(100000), promptpay: opt(z.string().regex(/^(0\d{9}|\d{13}|\d{15})$/)), account_name: z.string().trim().max(100),
  receiver_type: opt(z.string().regex(/^0\d{4}$/)), receiver_number: opt(z.string().regex(/^[0-9x]{4,20}$/)), contact: z.string().trim().max(200),
  slip2go_url: opt(z.url({ protocol: /^https$/ })), slip2go_secret: z.string().trim().max(500), line_channel: opt(z.string().regex(/^\d{5,20}$/)), line_secret: z.string().trim().max(100),
}).partial();
const BASE = { price: 999, promptpay: '', account_name: '', receiver_type: '', receiver_number: '', contact: '', slip2go_url: '', slip2go_secret: '', line_channel: '', line_secret: '' };
let cache; let at = 0;
export async function all() {
  if (cache && Date.now() - at < 10e3) return cache;
  const s = { ...BASE }; for (const r of await repo.settings()) s[r.name] = SECRET.has(r.name) ? unseal(Buffer.from(r.value, 'base64'), `setting:${r.name}`).toString() : r.value;
  s.price = Number(s.price); cache = s; at = Date.now(); return s;
}
export async function save(body) {
  const r = schema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', `ช่อง ${r.error.issues[0].path[0] ?? ''} ไม่ถูกต้อง ตรวจแล้วบันทึกใหม่`);
  // ช่องลับที่เว้นว่าง = ใช้ค่าเดิม
  for (const [k, v] of Object.entries(r.data)) if (!SECRET.has(k) || v) await repo.setSetting(k, SECRET.has(k) ? seal(Buffer.from(v), `setting:${k}`).toString('base64') : String(v));
  cache = null; return forAdmin();
}
export const forAdmin = async () => { const s = await all(); return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, SECRET.has(k) ? Boolean(v) : v])); };
export const forWeb = async () => { const s = await all(); return { price: s.price, free: env.freePublish, pay: Boolean(s.promptpay), line: Boolean(s.line_channel && s.line_secret), contact: s.contact }; };
