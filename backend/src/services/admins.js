import { z } from 'zod';
import { AppError } from '../errors.js';
import { checkPassword, hashPassword, seal, token, unseal } from '../crypto.js';
import * as repo from '../repositories/accounts.js';
import { names } from './payments.js';
import { totpOf } from './auth.js';
import { match, newSecret } from './totp.js';

const bad = (m) => new AppError(400, 'invalid', m);
/* ยืนยันรหัสของคนที่กดทุกครั้ง เครื่องที่เปิดค้างไว้จึงใช้ยึดระบบไม่ได้ */
export async function confirm(me, password) {
  const a = await repo.adminById(me);
  if (!a || typeof password !== 'string' || password.length > 200 || !await checkPassword(password, a.password_hash)) throw new AppError(403, 'bad_password', 'รหัสผ่านของคุณไม่ถูกต้อง กรอกใหม่อีกครั้ง');
}
const other = async (me, id) => {
  const a = await repo.adminById(Number(id) || 0); if (!a) throw new AppError(404, 'not_found', 'ไม่พบผู้ดูแลคนนี้ โหลดหน้าใหม่');
  // ห้ามลบตัวเอง ระบบจึงเหลือผู้ดูแลอย่างน้อยหนึ่งคนเสมอ
  if (a.id === me) throw new AppError(409, 'self', 'ทำกับบัญชีของตัวเองไม่ได้ ให้ผู้ดูแลคนอื่นทำให้'); return a;
};

export const list = async (me) => (await repo.admins()).map((a) => ({ ...a, twofa: Boolean(a.twofa), me: a.id === me }));
/* ระบบสุ่มรหัสให้และแสดงครั้งเดียว ในฐานข้อมูลเก็บเฉพาะ hash */
export async function add(me, body) {
  const r = z.object({ username: z.string().trim().regex(/^[a-z0-9_.-]{3,40}$/i) }).safeParse(body); if (!r.success) throw bad('ชื่อผู้ใช้ใช้ได้เฉพาะ a-z 0-9 . _ - อย่างน้อย 3 ตัว');
  await confirm(me, body.confirm); const { username } = r.data; const password = token(12);
  try { await repo.addAdmin(username, await hashPassword(password)); } catch (e) { if (e.code === 'ER_DUP_ENTRY') throw new AppError(409, 'taken', 'มีชื่อผู้ใช้นี้แล้ว ใช้ชื่ออื่น'); throw e; }
  return { username, password };
}
export async function reset(me, id, body) {
  const a = await other(me, id); await confirm(me, body?.confirm); const password = token(12);
  await repo.setPassword(a.id, await hashPassword(password)); await repo.setTotp(a.id, null); await repo.cleared(a.username.toLowerCase()); await repo.dropAdminSessions(a.id); return { username: a.username, password }; // ทำมือถือหาย ให้ผู้ดูแลคนอื่นตั้งรหัสใหม่ รหัส 6 หลักเดิมถูกล้างด้วย
}
export async function remove(me, id, body) {
  const a = await other(me, id); await confirm(me, body?.confirm); await repo.removeAdmin(a.id); await repo.dropAdminSessions(a.id); return { username: a.username };
}
/* เปลี่ยนรหัสแล้วเครื่องอื่นที่ค้างอยู่หลุดทั้งหมด เครื่องนี้ใช้ต่อได้ */
export async function changePassword(me, session, body) {
  const next = body?.password; if (typeof next !== 'string' || next.length < 12 || next.length > 200) throw bad('รหัสผ่านใหม่ต้องยาว 12 ตัวขึ้นไป');
  await confirm(me, body.confirm); await repo.setPassword(me, await hashPassword(next)); await repo.dropAdminSessions(me, session);
}

/* รหัส 2 ชั้น: ความลับยังไม่ถูกเก็บจนกว่าจะกรอกรหัสจากแอปได้ถูก ตั้งค้างไว้ครึ่งทางจึงไม่ล็อกตัวเอง */
export async function twofaStart(me, body) {
  await confirm(me, body?.confirm); const a = await repo.adminById(me); const secret = newSecret();
  return { secret, url: `otpauth://totp/${encodeURIComponent(`JQ Wedding:${a.username}`)}?secret=${secret}&issuer=${encodeURIComponent('JQ Wedding')}`, ticket: seal(Buffer.from(JSON.stringify({ secret, at: Date.now() })), `totp-new:${me}`).toString('base64url') };
}
export async function twofaOn(me, session, body) {
  let t; try { t = JSON.parse(unseal(Buffer.from(String(body?.ticket ?? '').slice(0, 1000), 'base64url'), `totp-new:${me}`)); } catch { t = null; }
  if (!t || Date.now() - t.at > 15 * 6e4) throw new AppError(400, 'expired', 'หมดเวลาตั้งค่า เริ่มเปิดรหัส 2 ชั้นใหม่อีกครั้ง');
  const step = match(t.secret, body.code); if (!step) throw new AppError(400, 'bad_code', 'รหัส 6 หลักไม่ตรง ดูรหัสล่าสุดในแอปแล้วกรอกใหม่');
  await repo.setTotp(me, seal(Buffer.from(t.secret), `totp:${me}`).toString('base64'), step); await repo.dropAdminSessions(me, session);
}
export async function twofaOff(me, body) {
  await confirm(me, body?.confirm); const a = await repo.adminById(me); if (!a.totp) return;
  const step = match(totpOf(a), body.code, Number(a.totp_step)); if (!step || !await repo.useStep(me, step)) throw new AppError(403, 'bad_code', 'รหัส 6 หลักไม่ถูกต้อง รอรหัสใหม่ในแอปแล้วกรอกอีกครั้ง');
  await repo.setTotp(me, null);
}

/* ชื่อคู่บ่าวสาวอ่านจากการ์ดตอนเปิดดู ไม่เก็บซ้ำในประวัติ ลบการ์ดแล้วชื่อจึงหายตาม */
export async function history(before) {
  const rows = await repo.audits(Number(before) > 0 ? Number(before) : Number.MAX_SAFE_INTEGER, 51); const list = rows.slice(0, 50);
  const pick = (k) => list.filter((r) => r.action.startsWith(k)).map((r) => r.target);
  const pay = new Map((await repo.cardsOfPayments(pick('payment.'))).map((p) => [String(p.id), p.card_id]));
  const label = new Map((await repo.draftsOf([...new Set([...pick('card.'), ...pay.values()])])).map((c) => [c.id, names(c.draft)]));
  return { list: list.map((r) => ({ ...r, names: label.get(pay.get(r.target) ?? r.target) ?? '' })), more: rows.length > 50 };
}
