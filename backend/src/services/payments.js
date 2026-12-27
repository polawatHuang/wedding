import fs from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { seal, sha256, unseal } from '../crypto.js';
import * as slip2go from '../integrations/slip2go.js';
import * as repo from '../repositories/payments.js';
import { priceOf } from './codes.js';
import { all } from './settings.js';

/* ---------- QR พร้อมเพย์ (EMVCo) สร้างเอง ยอดเงินถูกล็อกไว้ใน QR ---------- */
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
export function crc16(s) { let c = 0xffff; for (const b of Buffer.from(s)) { c ^= b << 8; for (let i = 0; i < 8; i += 1) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); }
export function promptpay(id, amount) {
  const target = id.length === 10 ? tlv('01', `0066${id.slice(1)}`) : id.length === 13 ? tlv('02', id) : tlv('03', id);
  const s = tlv('00', '01') + tlv('01', '12') + tlv('29', tlv('00', 'A000000677010111') + target) + tlv('53', '764') + tlv('54', amount.toFixed(2)) + tlv('58', 'TH') + '6304'; return s + crc16(s);
}

const SAY = { 200401: 'บัญชีผู้รับในสลิปไม่ตรง ตรวจว่าโอนเข้าบัญชีในหน้านี้', 200402: 'ยอดเงินในสลิปไม่ตรงกับราคา', 200403: 'สลิปนี้เก่าเกินไป ใช้สลิปของการโอนครั้งนี้', 200404: 'ยังไม่พบรายการนี้ในธนาคาร รอ 2 นาทีแล้วส่งสลิปอีกครั้ง', 200406: 'อ่าน QR ในสลิปไม่ได้ ใช้รูปสลิปต้นฉบับจากแอปธนาคาร', 200500: 'ธนาคารไม่ยืนยันสลิปนี้', 400001: 'ไม่พบ QR ในรูป ใช้รูปสลิปเต็มใบจากแอปธนาคาร', 400002: 'เปิดรูปนี้ไม่ได้ ใช้รูปสลิป JPG หรือ PNG', used: 'สลิปนี้ถูกใช้ไปแล้ว', admin: 'ผู้ดูแลตรวจแล้วไม่พบยอดโอน ติดต่อเราได้ถ้าคุณโอนแล้ว' };
const view = (c, p, s, due) => ({ paid: Boolean(c.paid_at) || p?.status === 'paid', status: p?.status === 'checking' ? 'review' : p?.status ?? null, message: p?.status === 'rejected' ? SAY[p.result_code] || 'สลิปนี้ใช้ไม่ได้ ลองส่งรูปสลิปอีกครั้ง' : '', price: due.amount, full: s.price, code: due.code, discount: due.discount, contact: s.contact, line_oa: s.line_oa });
export async function status(c) {
  const s = await all(); const due = await priceOf(c, s.price); const v = view(c, await repo.latest(c.id), s, due); if (v.paid || !s.promptpay) return v;
  return { ...v, account: s.account_name, qr: await QRCode.toDataURL(promptpay(s.promptpay, due.amount), { margin: 1, width: 480 }) };
}
const file = (id) => path.join(env.slips, `${id}.bin`);
export async function submit(c, buf) {
  const s = await all(); if (c.paid_at) return status(c); if (!s.promptpay) throw new AppError(503, 'pay_off', 'ยังไม่เปิดรับชำระเงิน การ์ดของคุณถูกเก็บไว้แล้ว');
  const type = Buffer.isBuffer(buf) && (buf.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg' : buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'image/png' : null); if (!type) throw new AppError(400, 'bad_image', SAY[400002]);
  const hash = sha256(buf); const same = await repo.sameSlip(hash);
  if (same) { if (same.card_id === c.id) return status(c); throw new AppError(409, 'slip_used', SAY.used); }
  if (await repo.countToday(c.id) >= 10) throw new AppError(429, 'too_many_slips', `ส่งสลิปครบจำนวนวันนี้แล้ว ${s.contact ? `ติดต่อ ${s.contact}` : 'ลองใหม่พรุ่งนี้'}`);
  const due = await priceOf(c, s.price); const id = await repo.add({ card: c.id, amount: due.amount, hash, code: due.code, commission: due.commission }); await fs.mkdir(env.slips, { recursive: true }); await fs.writeFile(file(id), seal(buf, `slip:${id}`));
  await check(id, c, s, buf, type, due.amount); return status({ ...c, paid_at: null });
}
/* ผ่านอัตโนมัติเมื่อ Slip2Go ยืนยันครบทั้งผู้รับ ยอด วันที่ และเราตรวจยอดกับเลขอ้างอิงซ้ำเอง
   อะไรที่ไม่แน่ใจ (ระบบล่ม โทเคนหมด ยังไม่ตั้งค่า) ส่งให้คนตรวจ ไม่ปฏิเสธเงินของลูกค้า */
async function check(id, c, s, buf, type, amount) {
  const name = s.account_name && /[ก-๙]/.test(s.account_name) ? { accountNameTH: s.account_name } : {};
  if (!s.slip2go_url || !s.slip2go_secret || !s.receiver_type || !s.receiver_number) return repo.decide(id, 'review', 'manual');
  const since = new Date(Date.now() + 7 * 36e5 - 3 * 864e5).toISOString(); // คู่มือให้ส่งเวลาไทยแต่ลงท้าย Z
  const r = await slip2go.verify({ url: s.slip2go_url, secret: s.slip2go_secret, image: buf, type, receiver: { accountType: s.receiver_type, accountNumber: s.receiver_number, ...name }, amount, since });
  const ref = typeof r.data.transRef === 'string' ? r.data.transRef.slice(0, 80) : null;
  if (ref && await repo.usedRef(ref)) return repo.decide(id, 'rejected', 'used');
  if (r.code === '200200' && ref && Number(r.data.amount) === amount) { try { return await repo.pay(id, c.id, r.code, ref); } catch (e) { if (e.code === 'ER_DUP_ENTRY') return repo.decide(id, 'rejected', 'used'); throw e; } }
  // 200501 = เคยตรวจแล้ว อาจเป็นการส่งซ้ำหลังระบบล่ม จึงให้คนดู
  return repo.decide(id, SAY[r.code] ? 'rejected' : 'review', r.code || 'offline');
}

/* ---------- ผู้ดูแล ---------- */
const names = (draft) => { const t = JSON.parse(draft).text.th; return `${t.name1 || '?'} & ${t.name2 || '?'}`; };
export const list = async (st) => (await repo.list(['review', 'paid', 'rejected', 'checking', 'refunded'].includes(st) ? st : '')).map(({ draft, ...p }) => ({ ...p, names: names(draft), message: ['paid', 'refunded'].includes(p.status) ? '' : SAY[p.result_code] || '' }));
export async function slip(id) { try { const b = unseal(await fs.readFile(file(Number(id))), `slip:${Number(id)}`); return { b, type: b[0] === 0xff ? 'image/jpeg' : 'image/png' }; } catch { throw new AppError(404, 'not_found', 'ไม่พบรูปสลิปนี้'); } }
export async function decide(id, ok) { const p = await repo.get(Number(id)); if (!p || !(ok ? await repo.pay(p.id, p.card_id, 'admin', null) : await repo.decide(p.id, 'rejected', 'admin'))) throw new AppError(409, 'decided', 'รายการนี้ตัดสินไปแล้ว โหลดหน้าใหม่'); return p; }
/** บันทึกว่าแอดมินโอนคืนแล้ว การ์ดกลับเป็นยังไม่จ่าย ใช้ได้เฉพาะการ์ดที่ยังไม่สร้างลิงก์ หรือรายการที่ลูกค้าจ่ายซ้ำ */
export async function refund(id) { const r = await repo.refund(Number(id)); if (r === 'live') throw new AppError(409, 'published', 'การ์ดนี้สร้างลิงก์ให้แขกแล้ว จึงไม่เข้าเงื่อนไขคืนเงิน'); if (!r) throw new AppError(409, 'decided', 'รายการนี้คืนเงินไม่ได้ โหลดหน้าใหม่'); }
export const totals = repo.totals;
export const slipFiles = async (card) => (await repo.ofCard(card)).map((p) => file(p.id));
export const dropSlips = async (card) => { for (const f of await slipFiles(card)) await fs.rm(f, { force: true }); };
export { names };
