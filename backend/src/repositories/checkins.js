import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export const byKey = (card, key) => one('SELECT id FROM checkins WHERE card_id = :card AND client_key = :key', { card, key });
export const count = async (card) => (await one('SELECT COUNT(*) n FROM checkins WHERE card_id = :card', { card })).n;
// ส่งซ้ำจากเครื่องเดิมคือแก้ชื่อที่พิมพ์ผิด เวลาเช็กอินครั้งแรกไม่เปลี่ยน
export const put = (c) => query('INSERT INTO checkins (card_id, client_key, name, guests, note) VALUES (:card, :key, :name, :guests, :note) ON DUPLICATE KEY UPDATE name = :name, guests = :guests, note = :note', c);
export const place = async (card, id) => (await one('SELECT COUNT(*) n FROM checkins WHERE card_id = :card AND id <= :id', { card, id })).n;
export const list = (card) => query('SELECT id, name, guests, note, created_at FROM checkins WHERE card_id = :card ORDER BY id DESC', { card });
export const names = (card) => query('SELECT id, name FROM checkins WHERE card_id = :card ORDER BY id', { card });
export const remove = async (card, id) => (await query('DELETE FROM checkins WHERE card_id = :card AND id = :id', { card, id })).affectedRows === 1;
export const clear = (card) => query('DELETE FROM checkins WHERE card_id = :card', { card });
