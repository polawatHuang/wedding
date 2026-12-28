import crypto from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../errors.js';
import * as repo from '../repositories/checkins.js';

/* เช็กอินหน้างานแทนสมุดเซ็นชื่อ: แขกใส่ชื่อเอง รายชื่อทั้งหมดเห็นได้เฉพาะเจ้าของการ์ด */
const MAX = 3000;
const guest = z.object({ name: z.string().trim().min(1).max(80), guests: z.number().int().min(1).max(20).default(1), note: z.string().trim().max(300).default('') });
const parse = (s, v) => { const r = s.safeParse(v); if (!r.success) throw new AppError(400, 'invalid', 'ใส่ชื่อและจำนวนคนให้ครบ แล้วกดอีกครั้ง'); return r.data; };
async function put(card, key, g) {
  if (!await repo.byKey(card, key) && await repo.count(card) >= MAX) throw new AppError(409, 'full', 'รายชื่อเต็มแล้ว แจ้งบ่าวสาวที่โต๊ะหน้างานได้เลย');
  await repo.put({ card, key, ...g }); return (await repo.byKey(card, key)).id;
}
export async function arrive(c, body) { const { key, ...g } = parse(guest.extend({ key: z.uuid() }), body); const id = await put(c.id, key, g); return { id, no: await repo.place(c.id, id), name: g.name, guests: g.guests }; }

/* ---------- เจ้าของงาน ---------- */
export async function list(c) { const rows = await repo.list(c.id); return { list: rows.map(({ created_at: at, ...r }) => ({ ...r, at })), people: rows.reduce((n, r) => n + r.guests, 0) }; }
/** แขกที่ไม่มีมือถือ คนหน้างานใส่ชื่อให้ */
export async function add(c, body) { await put(c.id, crypto.randomUUID(), parse(guest, body)); return list(c); }
export async function remove(c, id) { if (!/^\d{1,15}$/.test(id) || !await repo.remove(c.id, Number(id))) throw new AppError(404, 'gone', 'ไม่พบชื่อนี้ อาจถูกลบไปแล้ว'); return list(c); }
export async function clear(c) { await repo.clear(c.id); return list(c); }
