import { SKINS } from './draft.js';
import { z } from 'zod';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { seal, unseal } from '../crypto.js';
import { has as hasArticles } from './articles.js';
import * as repo from '../repositories/accounts.js';

/* ค่าที่ผู้ดูแลแก้ได้จากหน้า /admin ค่าลับเข้ารหัสและไม่ถูกส่งกลับไปหน้าเว็บ */
const SECRET = new Set(['slip2go_secret', 'line_secret', 'minimax_key', 'maps_key', 'yt_key']);
// ช่องที่ทำให้เงินหรือบัญชีลูกค้าไหลไปที่อื่นได้ ต้องยืนยันรหัสผ่านทุกครั้งที่เปลี่ยน
const GUARDED = new Set(['promptpay', 'receiver_type', 'receiver_number', 'slip2go_url', 'slip2go_secret', 'line_channel', 'line_secret', 'line_oa']);
/* ป้าย HOT: 'auto' = นับจากการ์ดที่ส่งแขกจริง ถ้าร้านเลือกเองเก็บเป็นชื่อธีมคั่นจุลภาค ว่าง = ไม่ติดป้าย */
const HOT_MAX = 6; const HOT_AUTO = 3; const HOT_MIN = 3;
const hotList = z.string().max(300).refine((v) => { if (v === '' || v === 'auto') return true; const a = v.split(','); return a.length <= HOT_MAX && new Set(a).size === a.length && a.every((k) => SKINS.includes(k)); });
const opt = (s) => z.union([z.literal(''), s]);
// เพจของร้านที่ขึ้นท้ายเว็บและบอก Google รับเฉพาะโดเมนจริงของแต่ละเจ้า กันลิงก์ปลอมหลุดไปหน้าเว็บ
export const SOCIAL = { facebook: 'facebook.com|fb.com', instagram: 'instagram.com', tiktok: 'tiktok.com', youtube: 'youtube.com|youtu.be', x: 'x.com|twitter.com' };
const social = Object.fromEntries(Object.entries(SOCIAL).map(([k, d]) => [k, opt(z.string().trim().max(300).regex(new RegExp(`^https://([a-z]+\\.)?(${d.replaceAll('.', '\\.')})/[^\\s"'<>\\\\]+$`, 'i')))]));
const schema = z.strictObject({
  hot: hotList, free: z.boolean(), free_until: opt(z.iso.date()), price: z.coerce.number().int().min(1).max(100000), promptpay: opt(z.string().regex(/^(0\d{9}|\d{13}|\d{15})$/)), account_name: z.string().trim().max(100),
  receiver_type: opt(z.string().regex(/^0\d{4}$/)), receiver_number: opt(z.string().regex(/^[0-9x]{4,20}$/)), contact: z.string().trim().max(200), seller: z.string().trim().max(300),
  slip2go_url: opt(z.url({ protocol: /^https$/ })), slip2go_secret: z.string().trim().max(500), line_channel: opt(z.string().regex(/^\d{5,20}$/)), line_secret: z.string().trim().max(100),
  line_oa: opt(z.string().trim().toLowerCase().regex(/^@[a-z0-9._-]{2,40}$/)), minimax_key: z.string().trim().max(500), chat_model: z.string().trim().regex(/^[\w./-]{1,80}$/), chat_daily: z.coerce.number().int().min(0).max(100000), maps_key: z.string().trim().max(200), maps_daily: z.coerce.number().int().min(0).max(100000), yt_key: z.string().trim().max(200), yt_daily: z.coerce.number().int().min(0).max(100000), ...social,
}).partial();
const BASE = { hot: 'auto', free: '', free_until: '', price: 999, promptpay: '', account_name: '', receiver_type: '', receiver_number: '', contact: '', seller: '', slip2go_url: '', slip2go_secret: '', line_channel: '', line_secret: '', line_oa: '@jqwedding', minimax_key: '', chat_model: 'MiniMax-M3.1-Flash', chat_daily: 1000, maps_key: '', maps_daily: 300, yt_key: '', yt_daily: 90, ...Object.fromEntries(Object.keys(SOCIAL).map((k) => [k, ''])) };
let cache; let at = 0;
export async function all() {
  if (cache && Date.now() - at < 10e3) return cache;
  const s = { ...BASE }; for (const r of await repo.settings()) s[r.name] = SECRET.has(r.name) ? unseal(Buffer.from(r.value, 'base64'), `setting:${r.name}`).toString() : r.value;
  s.price = Number(s.price); s.chat_daily = Number(s.chat_daily); s.maps_daily = Number(s.maps_daily); s.yt_daily = Number(s.yt_daily); cache = s; at = Date.now(); return s;
}
// ยังไม่เคยตั้งในหน้า /admin ให้ใช้ค่า FREE_PUBLISH ใน .env เครื่องที่ติดตั้งไปแล้วจึงทำงานเหมือนเดิม
const switchOn = (s) => (s.free === '' ? env.freePublish : s.free === 'true');
// วันสิ้นสุดนับถึงสิ้นวันตามเวลาไทย เทียบสดทุกครั้งที่ถาม จึงเริ่มเก็บเงินตรงเวลาโดยไม่ต้องมีงานตั้งเวลา
export const isOver = (day, now = Date.now()) => Boolean(day) && now > Date.parse(`${day}T23:59:59.999+07:00`);
const freeOf = (s) => switchOn(s) && !isOver(s.free_until);
export const isFree = async () => freeOf(await all());
/** คืนชื่อช่องที่เปลี่ยนจริง ให้ประวัติบอกได้ว่าใครแก้อะไร */
export async function save({ confirm: _, ...body } = {}, prove = async () => {}) {
  const r = schema.safeParse(body); if (!r.success) throw new AppError(400, 'invalid', `ช่อง ${r.error.issues[0].path[0] ?? ''} ไม่ถูกต้อง ตรวจแล้วบันทึกใหม่`);
  // ช่องลับที่เว้นว่าง = ใช้ค่าเดิม
  cache = null; const old = await all(); const changed = Object.entries(r.data).filter(([k, v]) => (!SECRET.has(k) || v) && String(v) !== String(old[k]));
  // วันที่ผ่านไปแล้ว = เปิดแล้วไม่ฟรีจริง ต้องบอกตั้งแต่ตอนบันทึก ไม่ปล่อยให้คิดว่าเปิดอยู่
  if ((r.data.free || r.data.free_until) && isOver(r.data.free_until ?? old.free_until)) throw new AppError(400, 'day_passed', 'วันสิ้นสุดผ่านไปแล้ว เลือกวันนี้หรือวันหลังจากนี้');
  if (changed.some(([k]) => GUARDED.has(k))) await prove();
  for (const [k, v] of changed) await repo.setSetting(k, SECRET.has(k) ? seal(Buffer.from(v), `setting:${k}`).toString('base64') : String(v));
  cache = null; return changed.map(([k]) => k);
}
let used; let usedAt = 0;
export async function skinsUsed() {
  // ลูกค้าเปิดเว็บทุกคนเรียกถึงตรงนี้ นับใหม่ทุก 10 นาทีพอ
  if (!used || Date.now() - usedAt > 6e5) { used = (await repo.usedSkins()).filter((r) => SKINS.includes(r.skin)).map((r) => ({ skin: r.skin, n: Number(r.n) })); usedAt = Date.now(); } return used;
}
/** ยอดต่ำกว่า 3 ใบยังบอกไม่ได้ว่ามาแรง ไม่ติดป้ายให้ ดีกว่าบอกลูกค้าผิด */
const hotOf = async (s) => (s.hot === 'auto' ? (await skinsUsed()).filter((r) => r.n >= HOT_MIN).slice(0, HOT_AUTO).map((r) => r.skin) : s.hot.split(',').filter(Boolean));
/** ลำดับยอดนิยม: ธีมที่ติด HOT ก่อน แล้วตามจำนวนการ์ดที่ส่งแขก ส่งแค่ลำดับ ไม่เปิดเผยยอด */
const popularOf = async (hot) => [...new Set([...hot, ...(await skinsUsed()).map((r) => r.skin)])].slice(0, 12);
export const forAdmin = async () => { const s = await all(); return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, SECRET.has(k) ? Boolean(v) : k === 'free' ? freeOf(s) : v])); };
export const forWeb = async () => { const s = await all(); const hot = await hotOf(s); return { articles: await hasArticles(), checkin: true, reviews: true, review_first: freeOf(s), price: s.price, free: freeOf(s), free_until: freeOf(s) ? s.free_until : '', pay: Boolean(s.promptpay), line: Boolean(s.line_channel && s.line_secret), contact: s.contact, seller: s.seller, line_oa: s.line_oa, chat: Boolean(s.minimax_key && s.chat_daily), chat_v: 2, hot, popular: await popularOf(hot), can_delete: true, can_leave: true, pair: 2, type: 1, hall: 2, places: Boolean(s.maps_key && s.maps_daily), map_link: true, song: 3, songs: Boolean(s.yt_key && s.yt_daily), skins: SKINS, social: Object.fromEntries(Object.keys(SOCIAL).filter((k) => s[k]).map((k) => [k, s[k]])) }; };
