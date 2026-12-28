import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
const HEAD = 'id, slug, title, summary, cover, status, published_at, updated_at';
export const live = () => query("SELECT slug, title, summary, cover, published_at, updated_at FROM articles WHERE status = 'live' ORDER BY published_at DESC, id DESC LIMIT 500");
export const livePage = (skip, take) => query("SELECT slug, title, summary, cover, published_at, updated_at FROM articles WHERE status = 'live' ORDER BY published_at DESC, id DESC LIMIT :take OFFSET :skip", { skip, take });
export const liveCount = async () => (await one("SELECT COUNT(*) AS n FROM articles WHERE status = 'live'")).n;
export const liveFull = () => query("SELECT slug, title, summary, cover, body, published_at FROM articles WHERE status = 'live' ORDER BY published_at DESC, id DESC LIMIT 2000");
export const liveOne = (slug) => one("SELECT slug, title, summary, cover, body, published_at, updated_at FROM articles WHERE slug = :slug AND status = 'live'", { slug });
export const any = async () => Boolean(await one("SELECT id FROM articles WHERE status = 'live' LIMIT 1"));
export const list = () => query(`SELECT ${HEAD} FROM articles ORDER BY status = 'live', updated_at DESC, id DESC LIMIT 500`);
export const get = (id) => one(`SELECT ${HEAD}, body FROM articles WHERE id = :id`, { id });
export const add = async (a) => (await query('INSERT INTO articles (slug, title, summary, cover, body) VALUES (:slug, :title, :summary, :cover, :body)', a)).insertId;
export const save = (id, a) => query('UPDATE articles SET slug = :slug, title = :title, summary = :summary, cover = :cover, body = :body, updated_at = UTC_TIMESTAMP() WHERE id = :id', { ...a, id });
// วันเผยแพร่ครั้งแรกไม่เปลี่ยน เอาลงแล้วขึ้นใหม่จึงไม่กลายเป็นบทความใหม่ในสายตา Google
export const setStatus = (id, status) => query("UPDATE articles SET status = :status, published_at = IF(:status = 'live', COALESCE(published_at, UTC_TIMESTAMP()), published_at) WHERE id = :id", { id, status });
export const remove = async (id) => (await query('DELETE FROM articles WHERE id = :id', { id })).affectedRows === 1;
