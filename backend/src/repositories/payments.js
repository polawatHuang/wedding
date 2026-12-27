import { pool, query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export const add = async (p) => (await query('INSERT INTO payments (card_id, amount, slip_hash, code, commission) VALUES (:card, :amount, :hash, :code, :commission)', p)).insertId;
export const get = (id) => one('SELECT * FROM payments WHERE id = :id', { id });
export const latest = (card) => one('SELECT * FROM payments WHERE card_id = :card ORDER BY id DESC LIMIT 1', { card });
export const countToday = async (card) => (await one('SELECT COUNT(*) n FROM payments WHERE card_id = :card AND created_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)', { card })).n;
export const sameSlip = (hash) => one("SELECT id, card_id, status FROM payments WHERE slip_hash = :hash AND status <> 'rejected' LIMIT 1", { hash });
export const usedRef = (ref) => one("SELECT id FROM payments WHERE trans_ref = :ref", { ref });
export const decide = async (id, status, code, ref = null) => (await query("UPDATE payments SET status = :status, result_code = :code, trans_ref = COALESCE(:ref, trans_ref), decided_at = UTC_TIMESTAMP() WHERE id = :id AND status IN ('checking', 'review')", { id, status, code, ref })).affectedRows === 1;
/** จ่ายสำเร็จ: เลขอ้างอิงห้ามซ้ำ และการ์ดต้องถูกปลดล็อกพร้อมกันใน transaction เดียว */
export async function pay(id, card, code, ref) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const [r] = await c.query("UPDATE payments SET status = 'paid', result_code = ?, trans_ref = COALESCE(?, trans_ref), decided_at = UTC_TIMESTAMP() WHERE id = ? AND status IN ('checking', 'review')", [code, ref, id]);
    if (r.affectedRows === 1) await c.query('UPDATE cards SET paid_at = COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id = ?', [card]);
    await c.commit(); return r.affectedRows === 1;
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}
/** คืน true / 'live' (สร้างลิงก์แล้ว) / false  ล็อกแถวการ์ดก่อน กันลูกค้ากดสร้างลิงก์ตอนกำลังคืนเงิน */
export async function refund(id) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction(); const done = async (r) => { await (r === true ? c.commit() : c.rollback()); return r; };
    const [[k]] = await c.query('SELECT c.id, c.published_at FROM cards c JOIN payments p ON p.card_id = c.id WHERE p.id = ? FOR UPDATE', [id]); if (!k) return await done(false);
    const [[o]] = await c.query("SELECT COUNT(*) n FROM payments WHERE card_id = ? AND status = 'paid' AND id <> ?", [k.id, id]); if (k.published_at && !o.n) return await done('live');
    const [r] = await c.query("UPDATE payments SET status = 'refunded', decided_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'paid'", [id]); if (r.affectedRows !== 1) return await done(false);
    if (!o.n) await c.query('UPDATE cards SET paid_at = NULL WHERE id = ?', [k.id]); return await done(true);
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}
export const list = (status) => query(`SELECT p.id, p.card_id, p.amount, p.status, p.result_code, p.trans_ref, p.code, p.created_at, p.decided_at, c.slug, c.published_at, c.draft FROM payments p JOIN cards c ON c.id = p.card_id WHERE (:status = '' OR p.status = :status OR (:status = 'review' AND p.status = 'checking')) ORDER BY p.id DESC LIMIT 100`, { status });
export const totals = () => one("SELECT (SELECT COUNT(*) FROM cards) cards, (SELECT COUNT(*) FROM cards WHERE published_at IS NOT NULL) published, (SELECT COUNT(*) FROM payments WHERE status IN ('review', 'checking')) review, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'paid') income");
export const ofCard = (card) => query('SELECT id FROM payments WHERE card_id = :card', { card });
