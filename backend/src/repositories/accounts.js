import { query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export async function upsertUser(sub, name) { await query('INSERT INTO users (line_sub, name) VALUES (:sub, :name) ON DUPLICATE KEY UPDATE name = :name', { sub, name }); return one('SELECT id, name FROM users WHERE line_sub = :sub', { sub }); }
export const user = (id) => one('SELECT id, name FROM users WHERE id = :id', { id });
// เช็กการ์ดในคำสั่งเดียวกับการลบ การ์ดที่เพิ่งผูกพร้อมกันจึงไม่หลุดจากเจ้าของ
export const removeUser = async (id) => (await query('DELETE FROM users WHERE id = :id AND NOT EXISTS (SELECT 1 FROM cards c WHERE c.user_id = :id)', { id })).affectedRows === 1;
export const dropUserSessions = (id) => query("DELETE FROM sessions WHERE kind IN ('user', 'login') AND owner_id = :id", { id });
export const putAdmin = (name, hash) => query('INSERT INTO admins (username, password_hash) VALUES (:name, :hash) ON DUPLICATE KEY UPDATE password_hash = :hash, totp = NULL, totp_step = 0', { name, hash });
export const admin = (name) => one('SELECT id, password_hash, totp, totp_step FROM admins WHERE username = :name', { name });
export const adminById = (id) => one('SELECT id, username, password_hash, totp, totp_step FROM admins WHERE id = :id', { id });
export const admins = () => query('SELECT id, username, created_at, totp IS NOT NULL AS twofa FROM admins ORDER BY username');
export const addAdmin = (name, hash) => query('INSERT INTO admins (username, password_hash) VALUES (:name, :hash)', { name, hash });
export const setPassword = (id, hash) => query('UPDATE admins SET password_hash = :hash WHERE id = :id', { id, hash });
// ตั้งหรือปิดรหัส 6 หลัก step ต้องขยับขึ้นเท่านั้น สองเครื่องส่งรหัสเดียวกันพร้อมกันจึงผ่านแค่เครื่องเดียว
export const setTotp = (id, totp, step = 0) => query('UPDATE admins SET totp = :totp, totp_step = :step WHERE id = :id', { id, totp, step });
export const useStep = async (id, step) => (await query('UPDATE admins SET totp_step = :step WHERE id = :id AND totp_step < :step', { id, step })).affectedRows === 1;
export const guard = (name) => one('SELECT fails, GREATEST(0, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), until_at)) AS wait FROM login_guard WHERE name = :name AND updated_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)', { name });
// ผิดครบ 5 ครั้งเริ่มพัก 1 นาที แล้วเพิ่มเท่าตัวจนถึง 1 ชั่วโมง
export async function missed(name) {
  await query('DELETE FROM login_guard WHERE updated_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY) LIMIT 500');
  await query('INSERT INTO login_guard (name, fails, updated_at) VALUES (:name, 1, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE fails = LEAST(fails + 1, 1000), until_at = IF(fails >= 5, DATE_ADD(UTC_TIMESTAMP(), INTERVAL LEAST(60, POW(2, LEAST(fails, 11) - 5)) MINUTE), NULL), updated_at = UTC_TIMESTAMP()', { name });
}
export const cleared = (name) => query('DELETE FROM login_guard WHERE name = :name', { name });
export const removeAdmin = (id) => query('DELETE FROM admins WHERE id = :id', { id });
export const addSession = async (s) => { await query('DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP() LIMIT 500'); return query('INSERT INTO sessions (token_hash, kind, owner_id, challenge, expires_at) VALUES (:hash, :kind, :owner, :challenge, DATE_ADD(UTC_TIMESTAMP(), INTERVAL :minutes MINUTE))', { challenge: null, ...s }); };
export const session = (hash, kind) => one('SELECT owner_id, challenge FROM sessions WHERE token_hash = :hash AND kind = :kind AND expires_at > UTC_TIMESTAMP()', { hash, kind });
export const dropSession = async (hash) => (await query('DELETE FROM sessions WHERE token_hash = :hash', { hash })).affectedRows === 1;
export const dropAdminSessions = (owner, keep = '') => query("DELETE FROM sessions WHERE kind = 'admin' AND owner_id = :owner AND token_hash <> :keep", { owner, keep });
/** ธีมที่คู่บ่าวสาวสร้างลิงก์ส่งแขกจริงใน 90 วัน ฉบับร่างที่ลองเล่นไม่นับ */
export const usedSkins = () => query("SELECT IF(JSON_VALID(draft), COALESCE(JSON_UNQUOTE(JSON_EXTRACT(draft, '$.skin')), 'rose'), 'rose') skin, COUNT(*) n FROM cards WHERE published_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 90 DAY) GROUP BY skin ORDER BY n DESC, skin");
export const settings = () => query('SELECT name, value FROM settings');
export const setSetting = (name, value) => query('INSERT INTO settings (name, value) VALUES (:name, :value) ON DUPLICATE KEY UPDATE value = :value', { name, value });
export const audit = (admin_, action, target = '') => query('INSERT INTO audits (admin_id, actor, action, target) VALUES (:admin, COALESCE((SELECT username FROM admins WHERE id = :admin), \'\'), :action, :target)', { admin: admin_, action, target: String(target).slice(0, 255) });
export const audits = (before, limit) => query('SELECT id, actor, action, target, created_at FROM audits WHERE id < :before ORDER BY id DESC LIMIT :limit', { before, limit });
export const cardsOfPayments = async (ids) => (ids.length ? query('SELECT id, card_id FROM payments WHERE id IN (:ids)', { ids }) : []);
export const draftsOf = async (ids) => (ids.length ? query('SELECT id, draft FROM cards WHERE id IN (:ids)', { ids }) : []);
