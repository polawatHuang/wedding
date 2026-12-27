import { z } from 'zod';
import { AppError } from '../errors.js';
import * as repo from '../repositories/codes.js';
import { all } from './settings.js';

const CODE = /^[A-Z0-9]{3,20}$/;
const clean = (v) => String(v ?? '').trim().toUpperCase();
const none = () => new AppError(404, 'no_code', 'ไม่พบโค้ดนี้หรือปิดใช้แล้ว ตรวจตัวสะกดอีกครั้ง');
export const net = (price, k) => (k ? Math.max(1, price - k.discount) : price);

/** โค้ดที่ยังเปิดรับลูกค้าใหม่ */
async function open(v) { const code = clean(v); const k = CODE.test(code) ? await repo.get(code) : null; if (!k?.active) throw none(); return k; }
export async function check(v) { const k = await open(v); return { code: k.code, discount: k.discount, price: net((await all()).price, k) }; }
/** ใช้ตอนสร้างการ์ดจากลิงก์พาร์ตเนอร์ โค้ดผิดก็ยังสร้างการ์ดได้ */
export const tryOpen = async (v) => { try { return v ? (await open(v)).code : null; } catch (e) { if (e instanceof AppError) return null; throw e; } };
export async function apply(card, v) {
  const code = clean(v) ? (await open(v)).code : null;
  if (code !== card.code && !await repo.apply(card.id, code)) throw new AppError(409, 'code_locked', 'เปลี่ยนโค้ดไม่ได้หลังส่งสลิปแล้ว ติดต่อเราได้ถ้าลืมใส่โค้ด');
  return { ...card, code };
}
/** ยอดของการ์ดใบนี้ ใส่โค้ดไว้แล้วได้ราคานั้นเสมอ แม้โค้ดถูกปิดทีหลัง */
export async function priceOf(card, price) { const k = card.code ? await repo.get(card.code) : null; return { amount: net(price, k), code: k?.code ?? null, discount: price - net(price, k), commission: k?.commission ?? 0 }; }

/* ---------- ผู้ดูแล ---------- */
const money = z.coerce.number().int().min(0).max(100000);
const schema = z.object({ code: z.string().transform(clean).pipe(z.string().regex(CODE, 'โค้ดใช้ได้เฉพาะ A-Z 0-9 ยาว 3–20 ตัว')), partner: z.string().trim().max(80), discount: money, commission: money });
export async function add(body) {
  const r = schema.safeParse(body); if (!r.success) { const i = r.error.issues[0]; throw new AppError(400, 'invalid', i.path[0] === 'code' ? 'โค้ดใช้ได้เฉพาะ A-Z 0-9 ยาว 3–20 ตัว' : 'กรอกส่วนลดและค่าคอมเป็นจำนวนเต็มบาท'); }
  const k = r.data; const { price } = await all();
  if (k.discount >= price) throw new AppError(400, 'invalid', `ส่วนลดต้องน้อยกว่าราคา ${price.toLocaleString('en-US')} บาท`);
  if (k.commission > price - k.discount) throw new AppError(400, 'invalid', 'ค่าคอมมากกว่าเงินที่ได้รับหลังหักส่วนลด');
  if (k.commission && !k.partner) throw new AppError(400, 'invalid', 'ใส่ชื่อพาร์ตเนอร์ที่จะได้ค่าคอม');
  try { await repo.add(k); } catch (e) { if (e.code === 'ER_DUP_ENTRY') throw new AppError(409, 'taken', 'มีโค้ดนี้แล้ว ใช้ชื่ออื่น'); throw e; } return k;
}
export const list = async () => (await repo.list()).map((k) => ({ ...k, active: Boolean(k.active), income: Number(k.income), due: Number(k.due), waiting: Number(k.unpaid) - Number(k.due), paid_out: Number(k.paid_out), unpaid: undefined }));
export async function toggle(code, active) { if (!await repo.setActive(clean(code), active)) throw none(); return clean(code); }
export async function payout(code, amount) { if (!Number.isInteger(amount) || !await repo.payout(clean(code), amount)) throw new AppError(409, 'changed', 'ยอดค้างเปลี่ยนไปแล้ว โหลดหน้าใหม่แล้วตรวจยอดอีกครั้ง'); return clean(code); }
