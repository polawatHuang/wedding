import { z } from 'zod';
import { AppError } from '../errors.js';
import { reviewed } from '../repositories/cards.js';
import * as repo from '../repositories/reviews.js';
import { SKINS } from './draft.js';
import { isFree } from './settings.js';

/* รีวิว: ลูกค้าที่ส่งการ์ดแล้วเขียนได้งานละหนึ่งรีวิว ขึ้นเว็บเมื่อผู้ดูแลตรวจแล้วเท่านั้น */
const base = { name: z.string().trim().min(1, 'ใส่ชื่อที่จะแสดงก่อน').max(80, 'ชื่อยาวเกิน 80 ตัวอักษร'), rating: z.number('เลือกจำนวนดาวก่อน').int().min(1, 'เลือกจำนวนดาวก่อน').max(5), body: z.string().trim().min(10, 'เล่าอีกนิด อย่างน้อย 10 ตัวอักษร').max(600, 'รีวิวยาวเกิน 600 ตัวอักษร') };
const mineSchema = z.strictObject(base); const adminSchema = z.strictObject({ ...base, skin: z.enum(SKINS), status: z.enum(['wait', 'live', 'hidden']), sample: z.boolean() });
function check(s, v) { const r = s.safeParse(v); if (!r.success) throw new AppError(400, 'invalid', /[ก-๙]/.test(r.error.issues[0].message) ? r.error.issues[0].message : 'ข้อมูลรีวิวไม่ครบ ตรวจแล้วลองใหม่'); return r.data; }
const need = async (id) => { const r = /^\d{1,9}$/.test(String(id)) ? await repo.get(Number(id)) : null; if (!r) throw new AppError(404, 'no_review', 'ไม่พบรีวิวนี้ อาจถูกลบไปแล้ว'); return { ...r, card_id: undefined, customer: Boolean(r.card_id), sample: Boolean(r.sample) }; };

/** มีรีวิวจริงแม้แต่รายการเดียว ตัวอย่างต้องหายไปทั้งหมด คนอ่านจะได้ไม่ปนกัน */
export async function live() { let list = await repo.live(0); const sample = !list.length; if (sample) list = await repo.live(1); return { sample, list: list.map((r) => ({ ...r, sample: Boolean(r.sample), trial: Boolean(r.trial) })) }; }

export const mine = async (c) => ({ review: await repo.byCard(c.id) });
export async function send(c, body) {
  // ช่วงทดลองรีวิวได้ก่อนมีลิงก์ เพราะต้องรีวิวก่อนถึงจะได้ลิงก์
  const free = !c.paid_at && await isFree(); if (!c.published_at && !free) throw new AppError(409, 'not_sent', 'ส่งการ์ดให้แขกก่อน แล้วค่อยกลับมารีวิว');
  const r = check(mineSchema, body); await repo.send({ card: c.id, skin: JSON.parse(c.draft).skin || 'rose', trial: free ? 1 : 0, ...r }); if (c.owes_review) await reviewed(c.id); return mine(c);
}
export async function unsend(c) { await repo.dropMine(c.id); return { review: null }; }

/* ---------- ผู้ดูแล ---------- */
export const list = async () => ({ list: (await repo.list()).map(({ card_id: c, ...r }) => ({ ...r, customer: Boolean(c), sample: Boolean(r.sample), trial: Boolean(r.trial) })) });
export async function add(body) { return need(await repo.add(check(adminSchema, body))); }
export async function save(id, body) {
  const old = await need(id); const r = check(adminSchema, body);
  // รีวิวที่ลูกค้าเขียนจริงห้ามกลายเป็นตัวอย่าง ไม่งั้นจะหายจากหน้าเว็บโดยไม่รู้ตัว
  if (old.customer && r.sample) throw new AppError(400, 'invalid', 'รีวิวจากลูกค้าจริงตั้งเป็นตัวอย่างไม่ได้'); await repo.save(old.id, r); return need(id);
}
export async function remove(id) { const r = await need(id); await repo.remove(r.id); return r; }
