import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { env } from '../env.js';
import { AppError } from '../errors.js';
import { keepSong } from '../integrations/audio.js';
import { keep } from '../integrations/images.js';
import * as repo from '../repositories/cards.js';
import { byCard as reviewOf } from '../repositories/reviews.js';
import { dropSlips, names, slipFiles } from './payments.js';
import { isFree } from './settings.js';
import { tryOpen } from './codes.js';
import { sourceOf } from './stats.js';
import { draftSchema, expired } from './draft.js';

const MAX_IMAGES = 60; const MAX_RSVPS = 3000;
const RESERVED = new Set(['admin', 'api', 'login', 'studio', 'wedding', 'support', 'help', 'www', 'test']);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const parse = (schema, v, message) => { const r = schema.safeParse(v); if (!r.success) throw new AppError(400, 'invalid', message); return r.data; };
const asDraft = (v) => JSON.stringify(parse(draftSchema, v, 'ข้อมูลการ์ดไม่ถูกต้อง โหลดหน้าใหม่แล้วลองอีกครั้ง'));
const view = (c) => ({ id: c.id, rev: c.rev, draft: JSON.parse(c.draft), slug: c.slug, published: Boolean(c.published_at), paid: Boolean(c.paid_at), mine: Boolean(c.user_id) });

export async function create({ draft, code, source } = {}) {
  const id = crypto.randomBytes(8).toString('hex'); const key = crypto.randomBytes(24).toString('base64url');
  await repo.insert({ id, hash: hash(key), draft: asDraft(draft), code: await tryOpen(code), source: sourceOf(source) });
  return { id, key, rev: 1 }; // กุญแจแก้ไขส่งให้ครั้งเดียว ในฐานข้อมูลเก็บเฉพาะ hash
}

/** ยืนยันว่าเป็นเจ้าของการ์ดด้วยกุญแจในลิงก์แก้ไข หรือบัญชี LINE ที่ผูกไว้ ตอบเหมือนกันทั้งไม่พบและกุญแจผิด จะได้เดา id ไม่ได้ */
export async function own(id, key, user) {
  const c = /^[a-f0-9]{16}$/.test(id) && (key || user) ? await repo.byId(id) : null;
  if (c && user && c.user_id === user) return c;
  if (!c || !key || !crypto.timingSafeEqual(Buffer.from(c.edit_hash), Buffer.from(hash(String(key))))) throw new AppError(403, 'no_access', 'เปิดการ์ดใบนี้ไม่ได้ ใช้ลิงก์แก้ไขที่บันทึกไว้');
  return c;
}
// ติดรีวิวไว้เฉพาะช่วงทดลอง ปิดโหมดหรือจ่ายเงินแล้วต้องแชร์ได้ทันที
export const read = async (c) => ({ ...view(c), due: Boolean(c.owes_review && !c.paid_at && await isFree()) });

export async function save(c, { rev, draft }) {
  if (!Number.isInteger(rev) || !await repo.save(c.id, rev, asDraft(draft))) throw new AppError(409, 'conflict', 'การ์ดถูกแก้จากเครื่องอื่นแล้ว โหลดหน้าใหม่เพื่อดูฉบับล่าสุด');
  fresh(c.slug); return { rev: rev + 1 };
}

export async function addImage(c, buf) {
  const name = await keep(c.id, buf, MAX_IMAGES);
  return { file: `file:${name}` };
}

export const addSong = async (c, buf) => ({ id: await keepSong(c.id, buf, JSON.parse(c.draft).song?.id) });

export async function publish(c, body) {
  const { slug, room } = parse(z.object({ room: z.boolean().optional(), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$/) }), body, 'ชื่อลิงก์ใช้ได้เฉพาะ a-z 0-9 และขีดกลาง 3–40 ตัว');
  if (RESERVED.has(slug)) throw new AppError(409, 'slug_taken', 'ชื่อลิงก์นี้มีคนใช้แล้ว ลองชื่ออื่น');
  const free = await isFree(); const unpaid = new AppError(402, 'unpaid', 'ชำระเงินก่อน แล้วลิงก์จะพร้อมส่งให้แขกทันที');
  if (!c.paid_at && !free) throw unpaid;
  // เผยแพร่แล้วห้ามเปลี่ยนลิงก์ เพราะแขกถือลิงก์เดิมอยู่
  if (c.published_at && c.slug !== slug) throw new AppError(409, 'slug_locked', 'ส่งลิงก์ให้แขกไปแล้ว จึงเปลี่ยนชื่อลิงก์ไม่ได้');
  // ช่วงทดลอง ขอรีวิวก่อนได้ลิงก์ กี่ดาวก็ผ่าน การ์ดที่ส่งแขกไปแล้วไม่ย้อนมาบังคับ คนที่เปิดแค่ห้องเกมค่อยรีวิวตอนจะแชร์การ์ด
  const owes = free && !c.paid_at && !c.published_at && !await reviewOf(c.id);
  if (owes && !room) throw new AppError(409, 'review_first', 'ช่วงทดลอง ให้ดาวและเล่าสั้น ๆ ก่อน แล้วรับลิงก์ได้เลย');
  try { if (!await repo.publish(c.id, slug, free, owes)) throw unpaid; } catch (err) { if (err.code === 'ER_DUP_ENTRY') throw new AppError(409, 'slug_taken', 'ชื่อลิงก์นี้มีคนใช้แล้ว ลองชื่ออื่น'); throw err; }
  fresh(slug); return { slug, published: true, due: owes };
}

export async function claim(c, user) { if (!await repo.claim(c.id, user)) throw new AppError(409, 'claimed', 'การ์ดใบนี้ผูกกับบัญชี LINE อื่นอยู่แล้ว'); return { ok: true }; }
// ออกลิงก์แก้ไขใหม่ ลิงก์เดิมใช้ไม่ได้ทันที
export async function newKey(c) { const key = crypto.randomBytes(24).toString('base64url'); await repo.setKey(c.id, hash(key)); return { key }; }
const line = ({ draft, ...c }) => ({ ...c, names: names(draft), skin: JSON.parse(draft).skin || 'rose' });
export const mine = async (user) => (await repo.byUser(user)).map(line);
export const search = async (q) => (await repo.search(q)).map(line);
const need = async (id) => { const c = /^[a-f0-9]{16}$/.test(id) ? await repo.byId(id) : null; if (!c) throw new AppError(404, 'not_found', 'ไม่พบการ์ดใบนี้'); return c; };
export const grant = async (id) => { await need(id); await repo.markPaid(id); };
export async function remove(id) { const c = await need(id); await dropSlips(id); await repo.remove(id); await fs.rm(path.join(env.uploads, id), { recursive: true, force: true }); fresh(c.slug); }

// ประวัติการจ่ายเงินต้องอยู่ให้ร้านตรวจและคืนเงินได้ ใบที่มีเงินเกี่ยวข้องจึงให้ร้านเป็นคนลบ
export async function removeOwn(c) {
  const slips = await slipFiles(c.id);
  if (!await repo.removeFree(c.id)) throw new AppError(409, 'has_payment', 'การ์ดใบนี้มีรายการจ่ายเงิน ทักร้านทาง LINE ให้ช่วยลบ');
  for (const f of slips) await fs.rm(f, { force: true });
  await fs.rm(path.join(env.uploads, c.id), { recursive: true, force: true }); fresh(c.slug); return { ok: true };
}

async function live(slug) {
  const c = /^[a-z0-9-]{3,40}$/.test(slug) ? await repo.bySlug(slug) : null;
  if (!c) throw new AppError(404, 'not_found', 'ไม่พบการ์ดใบนี้ ตรวจลิงก์กับบ่าวสาวอีกครั้ง');
  if (expired(JSON.parse(c.draft))) throw new AppError(410, 'expired', 'การ์ดใบนี้หมดอายุแล้ว');
  return c;
}
/* กด F5 รัว ๆ หรือแขกเปิดพร้อมกันทั้งงาน ถามฐานข้อมูลครั้งเดียวต่อ 5 วินาที เจ้าของกดบันทึกแล้วล้างทันที แขกจึงเห็นของใหม่เลย */
const shown = new Map();
const fresh = (slug) => { hot.delete(slug); shown.delete(slug); };
export function open(slug) {
  const h = shown.get(slug); if (h && Date.now() - h.at < 5e3) return h.value;
  const value = live(slug).then((c) => ({ id: c.id, draft: JSON.parse(c.draft) })); const row = { at: Date.now(), value };
  if (shown.size > 200) shown.clear(); shown.set(slug, row); value.catch(() => { if (shown.get(slug) === row) shown.delete(slug); }); return value;
}

// ห้องเกมเรียกถี่มาก จึงจำการ์ดที่เพิ่งเปิดไว้ครู่หนึ่ง
const hot = new Map();
export async function liveCard(slug) {
  const h = hot.get(slug); if (h && Date.now() - h.at < 15e3) return h.card;
  const { id, published_at } = await live(slug); const card = { id, published_at }; if (hot.size > 500) hot.clear(); hot.set(slug, { at: Date.now(), card }); return card;
}

const rsvpSchema = z.object({ key: z.uuid(), name: z.string().trim().min(1).max(80), going: z.boolean(), guests: z.number().int().min(1).max(10), note: z.string().trim().max(500).default('') });
export async function reply(slug, body) {
  const c = await live(slug); const r = parse(rsvpSchema, body, 'กรอกชื่อและจำนวนคนให้ครบ แล้วส่งอีกครั้ง');
  if (await repo.countRsvps(c.id) >= MAX_RSVPS && !await repo.hasRsvp(c.id, r.key)) throw new AppError(409, 'full', 'รับคำตอบครบจำนวนแล้ว กรุณาติดต่อบ่าวสาวโดยตรง');
  await repo.putRsvp({ id: c.id, ...r }); return { ok: true };
}
export async function replies(c) {
  const list = (await repo.listRsvps(c.id)).map((r) => ({ id: r.id, name: r.name, going: Boolean(r.going), guests: r.guests, note: r.note, at: r.updated_at }));
  const yes = list.filter((r) => r.going); return { list, going: yes.reduce((n, r) => n + r.guests, 0), declined: list.length - yes.length };
}
/** แขกขอลบชื่อ คู่บ่าวสาวลบให้ได้ทันทีตามสิทธิใน PDPA */
export async function dropReply(c, id) { if (!/^\d{1,15}$/.test(id) || !await repo.dropRsvp(c.id, Number(id))) throw new AppError(404, 'gone', 'ไม่พบชื่อนี้ อาจถูกลบไปแล้ว'); return replies(c); }
