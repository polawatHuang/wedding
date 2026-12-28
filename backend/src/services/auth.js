import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { checkPassword, hashPassword, sha256, token, unseal } from '../crypto.js';
import * as line from '../integrations/line.js';
import * as repo from '../repositories/accounts.js';
import { all } from './settings.js';
import { match } from './totp.js';

const DAY = 1440;
async function open(kind, owner, minutes, challenge) { const t = token(); await repo.addSession({ hash: sha256(t), kind, owner, minutes, challenge }); return t; }
const bearer = (h) => /^Bearer ([\w-]{20,100})$/.exec(h || '')?.[1];
export const sessionHash = (header) => sha256(bearer(header) ?? '');
export async function whoami(header, kind) { const t = bearer(header); return t ? (await repo.session(sha256(t), kind))?.owner_id ?? null : null; }
// ตรวจว่าบัญชียังอยู่ด้วย ผู้ดูแลที่ถูกลบจึงหลุดทันทีแม้เพิ่งเข้าสู่ระบบ
export async function whoAdmin(header) { const id = await whoami(header, 'admin'); return id && await repo.adminById(id) ? id : null; }
export async function signOut(header) { const t = bearer(header); if (t) await repo.dropSession(sha256(t)); return { ok: true }; }

/** ลบบัญชี LINE ออกจากระบบเรา ต้องไม่มีการ์ดค้าง ไม่งั้นการ์ดจะไม่มีเจ้าของและไม่มีใครลบรูปได้ */
export async function leave(id) {
  if (!await repo.removeUser(id)) throw new AppError(409, 'has_cards', 'ลบการ์ดในบัญชีนี้ก่อน แล้วค่อยลบบัญชี การ์ดที่มีรายการจ่ายเงิน ทักร้านให้ช่วยลบ');
  await repo.dropUserSessions(id); return { ok: true };
}

/* LINE Login: หน้าเว็บอยู่คนละโดเมนกับ API จึงส่งรหัสครั้งเดียวกลับทาง # แล้วแลกเป็น session
   รหัสผูกกับเครื่องที่เริ่มเข้าสู่ระบบ คนอื่นได้ลิงก์ไปก็ใช้ไม่ได้ */
const callback = () => `${env.apiUrl}/api/auth/line/callback`;
export async function start({ web, challenge }) {
  const s = await all(); if (!s.line_channel || !s.line_secret) throw new AppError(503, 'line_off', 'ยังไม่เปิดเข้าสู่ระบบด้วย LINE ใช้ลิงก์แก้ไขไปก่อนได้');
  if (!env.origins.includes(web) || !/^[a-f0-9]{64}$/.test(challenge || '')) throw new AppError(400, 'invalid', 'เริ่มเข้าสู่ระบบใหม่จากหน้าการ์ด');
  const flow = { state: token(18), nonce: token(18), verifier: token(48), web, challenge };
  return { flow, url: line.authorizeUrl({ channel: s.line_channel, state: flow.state, nonce: flow.nonce, challenge: crypto.createHash('sha256').update(flow.verifier).digest('base64url'), redirect: callback() }) };
}
export async function finish(flow, { state, code }) {
  if (!flow || !state || state !== flow.state) throw new AppError(400, 'login_expired', 'เข้าสู่ระบบไม่สำเร็จ ลองใหม่จากหน้าการ์ด');
  if (!code) return `${flow.web}/#login=cancel`;
  const s = await all(); const who = await line.identify({ channel: s.line_channel, secret: s.line_secret, code, verifier: flow.verifier, nonce: flow.nonce, redirect: callback() });
  const u = await repo.upsertUser(who.sub, (who.name || '').slice(0, 100)); return `${flow.web}/#login=${await open('login', u.id, 2, flow.challenge)}`;
}
export async function exchange(body) {
  const b = z.object({ code: z.string().min(20).max(100), verifier: z.string().min(20).max(200) }).safeParse(body); const fail = new AppError(401, 'login_expired', 'เข้าสู่ระบบไม่สำเร็จ กดเข้าด้วย LINE อีกครั้ง'); if (!b.success) throw fail;
  const h = sha256(b.data.code); const s = await repo.session(h, 'login'); if (!s || s.challenge !== sha256(b.data.verifier) || !await repo.dropSession(h)) throw fail;
  return { token: await open('user', s.owner_id, 90 * DAY), name: (await repo.user(s.owner_id)).name };
}

export async function createAdmin(name, password) {
  if (!/^[a-z0-9_.-]{3,40}$/i.test(name) || password.length < 12) throw new Error('ชื่อผู้ใช้ a-z 0-9 อย่างน้อย 3 ตัว รหัสผ่านอย่างน้อย 12 ตัว');
  await repo.putAdmin(name, await hashPassword(password)); await repo.dropAdminSessions((await repo.admin(name)).id);
}
let decoy;
export const totpOf = (a) => unseal(Buffer.from(a.totp, 'base64'), `totp:${a.id}`).toString();
export async function adminLogin(body) {
  const b = z.object({ username: z.string().trim().toLowerCase().max(40), password: z.string().max(200), code: z.string().max(10).optional() }).safeParse(body); const a = b.success ? await repo.admin(b.data.username) : null; const name = b.data?.username ?? '';
  const g = b.success ? await repo.guard(name) : null; const wait = Number(g?.wait) || 0;
  // ตรวจรหัสเสมอแม้ไม่พบชื่อ เวลาตอบจึงไม่บอกว่ามีชื่อนี้หรือไม่
  decoy ??= await hashPassword(token()); const ok = await checkPassword(b.data?.password ?? '', a?.password_hash ?? decoy);
  const locked = new AppError(429, 'locked', `ลองผิดหลายครั้ง รออีก ${Math.max(1, Math.ceil(wait / 60))} นาทีแล้วเข้าใหม่`); const miss = async (e) => { await repo.missed(name); if ((g?.fails ?? 0) + 1 === 5) await repo.audit(0, 'login.block', name); throw e; };
  if (!b.success || !a || !ok) { if (wait) throw locked; await miss(new AppError(401, 'bad_login', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')); }
  if (a.totp) {
    // รหัส 6 หลักถูกคือเจ้าของตัวจริง เข้าได้แม้มีคนกำลังเดารหัสจนชื่อนี้ถูกพัก
    if (!b.data.code) throw wait ? locked : new AppError(401, 'need_code', 'กรอกรหัส 6 หลักจากแอปยืนยันตัวตน');
    const step = match(totpOf(a), b.data.code, Number(a.totp_step)); if (!step || !await repo.useStep(a.id, step)) { if (wait) throw locked; await miss(new AppError(401, 'bad_code', 'รหัส 6 หลักไม่ถูกต้อง รอรหัสใหม่ในแอปแล้วกรอกอีกครั้ง')); }
  } else if (wait) throw locked;
  await repo.cleared(name); return { id: a.id, token: await open('admin', a.id, 12 * 60) };
}
