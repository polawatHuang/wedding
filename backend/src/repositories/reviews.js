import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
const ALL = 'id, card_id, name, skin, rating, body, status, sample, trial, created_at, updated_at';
export const live = (sample) => query("SELECT id, name, skin, rating, body, sample, trial, created_at FROM reviews WHERE status = 'live' AND sample = :sample ORDER BY created_at DESC, id DESC LIMIT 60", { sample });
export const list = () => query(`SELECT ${ALL} FROM reviews ORDER BY status = 'wait' DESC, sample, updated_at DESC, id DESC LIMIT 500`);
export const get = (id) => one(`SELECT ${ALL} FROM reviews WHERE id = :id`, { id });
export const byCard = (card) => one('SELECT name, rating, body, status FROM reviews WHERE card_id = :card', { card });
// ลูกค้าแก้ข้อความเมื่อไร ต้องรอตรวจใหม่ทุกครั้ง
export const send = (r) => query("INSERT INTO reviews (card_id, name, skin, rating, body, trial) VALUES (:card, :name, :skin, :rating, :body, :trial) ON DUPLICATE KEY UPDATE name = :name, skin = :skin, rating = :rating, body = :body, status = 'wait'", r);
export const add = async (r) => (await query('INSERT INTO reviews (name, skin, rating, body, status, sample) VALUES (:name, :skin, :rating, :body, :status, :sample)', r)).insertId;
export const save = (id, r) => query('UPDATE reviews SET name = :name, skin = :skin, rating = :rating, body = :body, status = :status, sample = :sample WHERE id = :id', { ...r, id });
export const remove = (id) => query('DELETE FROM reviews WHERE id = :id', { id });
export const dropMine = (card) => query('DELETE FROM reviews WHERE card_id = :card', { card });
