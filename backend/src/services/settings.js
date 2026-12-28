import { SKINS } from './draft.js';
import { z } from 'zod';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { seal, unseal } from '../crypto.js';
import { has as hasArticles } from './articles.js';
import * as repo from '../repositories/accounts.js';

/* ค่าที่ผู้ดูแลแก้ได้จากหน้า /admin ค่าลับเข้ารหัสและไม่ถูกส่งกลับไปหน้าเว็บ */
const SECRET = new Set(['slip2go_secret', 'line_secret', 'minimax_key']);
// ช่องที่ทำให้เงินหรือบัญชีลูกค้าไหลไปที่อื่นได้ ต้องยืนยันรหัสผ่านทุกครั้งที่เปลี่ยน
const GUARDED = new Set(['promptpay', 'receiver_type', 'receiver_number', 'slip2go_url', 'slip2go_secret', 'line_channel', 'line_secret', 'line_oa']);
const opt = (s) => z.union([z.literal(''), s]);
// เพจของร้านที่ขึ้นท้ายเว็บและบอก Google รับเฉพาะโดเมนจริงของแต่ละเจ้า กันลิงก์ปลอมหลุดไปหน้าเว็บ
export const SOCIAL = { facebook: 'facebook.com|fb.com', instagram: 'instagram.com', tiktok: 'tiktok.com', youtube: 'youtube.com|youtu.be', x: 'x.com|twitter.com' };
const social = Object.fromEntries(Object.entries(SOCIAL).map(([k, d]) => [k, opt(z.string().trim().max(300).regex(new RegExp(`^https://([a-z]+\\.)?(${d.replaceAll('.', '\\.')})/[^\\s"'<>\\\\]+$`, 'i')))]));
const schema = z.strictObject({
  free: z.boolean(), price: z.coerce.number().int().min(1).max(100000), promptpay: opt(z.string().regex(/^(0\d{9}|\d{13}|\d{15})$/)), account_name: z.string().trim().max(100),
  receiver_type: opt(z.string().regex(/^0\d{4}$/)), receiver_number: opt(z.string().regex(/^[0-9x]{4,20}$/)), contact: z.string().trim().max(200), seller: z.string().trim().max(300),
  slip2go_url: opt(z.url({ protocol: /^https$/ })), slip2go_secret: z.string().trim().max(500), line_channel: opt(z.string().regex(/^\d{5,20}$/)), line_secret: z.string().trim().max(100),
  line_oa: opt(z.string().trim().toLowerCase().regex(/^@[a-z0-9._-]{2,40}$/)), minimax_key: z.string().trim().max(500), chat_model: z.string().trim().regex(/^[\w./-]{1,80}$/), chat_daily: z.coerce.number().int().min(0).max(100000), ...social,
}).partial();
const BASE = { free: '', price: 999, promptpay: '', account_name: '', receiver_type: '', receiver_number: '', contact: '', seller: '', slip2go_url: '', slip2go_secret: '', line_channel: '', line_secret: '', line_oa: '@jqwedding', minimax_key: '', chat_model: 'MiniMax-M3.1-Flash', chat_daily: 1000, ...Object.fromEntries(Object.keys(SOCIAL).map((k) => [k, ''])) };
let cache; let at = 0;
export async function all() {
  if (cache && Date.now() - at < 10e3) return cache;
  const s = { ...BASE }; for (const r of await repo.settings()) s[r.name] = SECRET.has(r.name) ? unseal(Buffer.from(r.value, 'base64'), `setting:${r.name}`).toString() : r.value;
  s.price = Number(s.price); s.chat_daily = Number(s.chat_daily); cache = s; at = Date.now(); return s;
}
// ยังไม่เคยตั้งในหน้า /admin ให้ใช้ค่า FREE_PUBLISH ใน .env เครื่องที่ติดตั้งไปแล้วจึงทำงานเหมือนเดิม
const freeOf = (s) => (s.free === '' ? env.freePublish : s.free === 'true');
export const isFree = async () => freeOf(await all());
/** คืนชื่อช่องที่เปลี่ยนจริง ให้ประวัติบอกได้ว่าใครแก้อะไร */
export async function save({ confirm: _, ...body } = {}, prove = async () => {}) {
  const r = schema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', `ช่อง ${r.error.issues[0].path[0] ?? ''} ไม่ถูกต้อง ตรวจแล้วบันทึกใหม่`);
  // ช่องลับที่เว้นว่าง = ใช้ค่าเดิม
  cache = null; const old = await all(); const changed = Object.entries(r.data).filter(([k, v]) => (!SECRET.has(k) || v) && String(v) !== String(old[k]));
  if (changed.some(([k]) => GUARDED.has(k))) await prove();
  for (const [k, v] of changed) await repo.setSetting(k, SECRET.has(k) ? seal(Buffer.from(v), `setting:${k}`).toString('base64') : String(v));
  cache = null; return changed.map(([k]) => k);
}
export const forAdmin = async () => { const s = await all(); return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, SECRET.has(k) ? Boolean(v) : k === 'free' ? freeOf(s) : v])); };
export const forWeb = async () => { const s = await all(); return { articles: await hasArticles(), checkin: true, reviews: true, review_first: freeOf(s), price: s.price, free: freeOf(s), pay: Boolean(s.promptpay), line: Boolean(s.line_channel && s.line_secret), contact: s.contact, seller: s.seller, line_oa: s.line_oa, chat: Boolean(s.minimax_key && s.chat_daily), chat_v: 2, can_delete: true, can_leave: true, skins: SKINS, social: Object.fromEntries(Object.keys(SOCIAL).filter((k) => s[k]).map((k) => [k, s[k]])) }; };
