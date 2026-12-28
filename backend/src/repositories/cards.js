import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export const insert = (c) => query('INSERT INTO cards (id, edit_hash, draft, code, source) VALUES (:id, :hash, :draft, :code, :source)', c);
export const byId = (id) => one('SELECT * FROM cards WHERE id = :id', { id });
export const bySlug = (slug) => one('SELECT * FROM cards WHERE slug = :slug AND published_at IS NOT NULL', { slug });
// บันทึกเฉพาะเมื่อ rev ตรงกัน กันสองเครื่องแก้ทับกันโดยไม่รู้ตัว
export const save = async (id, rev, draft) => (await query('UPDATE cards SET draft = :draft, rev = rev + 1 WHERE id = :id AND rev = :rev', { id, rev, draft })).affectedRows === 1;
// ตรวจว่าจ่ายแล้วซ้ำใน SQL เดียวกัน กันลิงก์หลุดออกมาตอนแอดมินกำลังบันทึกคืนเงิน
export const publish = async (id, slug, free, owes) => (await query('UPDATE cards SET slug = :slug, owes_review = IF(published_at IS NULL, :owes, owes_review), published_at = COALESCE(published_at, UTC_TIMESTAMP()) WHERE id = :id AND (:free = 1 OR paid_at IS NOT NULL)', { id, slug, free: free ? 1 : 0, owes: owes ? 1 : 0 })).affectedRows === 1;
export const reviewed = (id) => query('UPDATE cards SET owes_review = 0 WHERE id = :id', { id });
export const countRsvps = async (id) => (await one('SELECT COUNT(*) n FROM rsvps WHERE card_id = :id', { id })).n;
export const hasRsvp = (id, key) => one('SELECT id FROM rsvps WHERE card_id = :id AND client_key = :key', { id, key });
export const putRsvp = (r) => query(`INSERT INTO rsvps (card_id, client_key, name, going, guests, note) VALUES (:id, :key, :name, :going, :guests, :note)
  ON DUPLICATE KEY UPDATE name = :name, going = :going, guests = :guests, note = :note`, r);
export const dropRsvp = async (card, id) => (await query('DELETE FROM rsvps WHERE card_id = :card AND id = :id', { card, id })).affectedRows === 1;
export const listRsvps = (id) => query('SELECT id, name, going, guests, note, updated_at FROM rsvps WHERE card_id = :id ORDER BY updated_at DESC, id DESC', { id });
export const claim = async (id, user) => (await query('UPDATE cards SET user_id = :user WHERE id = :id AND (user_id IS NULL OR user_id = :user)', { id, user })).affectedRows >= 1;
export const byUser = (user) => query('SELECT id, draft, slug, published_at, paid_at, updated_at FROM cards WHERE user_id = :user ORDER BY updated_at DESC LIMIT 50', { user });
export const setKey = (id, hash) => query('UPDATE cards SET edit_hash = :hash WHERE id = :id', { id, hash });
export const search = (q) => query('SELECT id, slug, draft, published_at, paid_at, created_at FROM cards WHERE :q = \'\' OR slug LIKE :like OR id = :q OR draft LIKE :like ORDER BY created_at DESC LIMIT 50', { q, like: `%${q.replace(/[\\%_]/g, '\\$&')}%` });
export const markPaid = (id) => query('UPDATE cards SET paid_at = COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id = :id', { id });
// เจ้าของลบเองได้เฉพาะใบที่ไม่มีเงินเกี่ยวข้อง ตรวจใน SQL เดียวกัน กันสลิปที่ส่งเข้ามาพร้อมกันหายไปกับการ์ด
export const removeFree = async (id) => (await query("DELETE FROM cards WHERE id = :id AND paid_at IS NULL AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.card_id = :id AND p.status <> 'rejected')", { id })).affectedRows === 1;
export const remove = async (id) => (await query('DELETE FROM cards WHERE id = :id', { id })).affectedRows === 1;
