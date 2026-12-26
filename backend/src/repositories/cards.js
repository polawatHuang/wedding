import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export const insert = (c) => query('INSERT INTO cards (id, edit_hash, draft) VALUES (:id, :hash, :draft)', c);
export const byId = (id) => one('SELECT * FROM cards WHERE id = :id', { id });
export const bySlug = (slug) => one('SELECT * FROM cards WHERE slug = :slug AND published_at IS NOT NULL', { slug });
// บันทึกเฉพาะเมื่อ rev ตรงกัน กันสองเครื่องแก้ทับกันโดยไม่รู้ตัว
export const save = async (id, rev, draft) => (await query('UPDATE cards SET draft = :draft, rev = rev + 1 WHERE id = :id AND rev = :rev', { id, rev, draft })).affectedRows === 1;
export const publish = (id, slug) => query('UPDATE cards SET slug = :slug, published_at = COALESCE(published_at, UTC_TIMESTAMP()) WHERE id = :id', { id, slug });
export const countRsvps = async (id) => (await one('SELECT COUNT(*) n FROM rsvps WHERE card_id = :id', { id })).n;
export const hasRsvp = (id, key) => one('SELECT id FROM rsvps WHERE card_id = :id AND client_key = :key', { id, key });
export const putRsvp = (r) => query(`INSERT INTO rsvps (card_id, client_key, name, going, guests, note) VALUES (:id, :key, :name, :going, :guests, :note)
  ON DUPLICATE KEY UPDATE name = :name, going = :going, guests = :guests, note = :note`, r);
export const listRsvps = (id) => query('SELECT name, going, guests, note, updated_at FROM rsvps WHERE card_id = :id ORDER BY updated_at DESC, id DESC', { id });
