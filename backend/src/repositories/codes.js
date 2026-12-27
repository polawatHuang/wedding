import { pool, query } from '../db.js';

const one = async (sql, p) => (await query(sql, p))[0] ?? null;
export const get = (code) => one('SELECT code, partner, discount, commission, active FROM codes WHERE code = :code', { code });
export const add = (c) => query('INSERT INTO codes (code, partner, discount, commission) VALUES (:code, :partner, :discount, :commission)', c);
export const setActive = async (code, active) => (await query('UPDATE codes SET active = :active WHERE code = :code', { code, active: active ? 1 : 0 })).affectedRows === 1;
// เปลี่ยนโค้ดไม่ได้ระหว่างรอตรวจสลิปหรือจ่ายแล้ว ยอดในสลิปจึงตรงกับยอดที่ลูกค้าเห็นตอนโอน
export const apply = async (card, code) => (await query("UPDATE cards SET code = :code WHERE id = :card AND paid_at IS NULL AND NOT EXISTS (SELECT 1 FROM payments WHERE card_id = :card AND status IN ('checking', 'review'))", { card, code })).affectedRows === 1;

/* ค่าคอมถึงกำหนดเมื่อลูกค้าหมดสิทธิ์ขอคืนเงิน คือสร้างลิงก์แล้ว หรือเกิน 7 วันหลังจ่าย */
const DUE = "p.status = 'paid' AND p.commission > 0 AND p.commission_paid_at IS NULL AND (c.published_at IS NOT NULL OR p.decided_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY))";
export const list = () => query(`SELECT k.code, k.partner, k.discount, k.commission, k.active, k.created_at,
  (SELECT COUNT(*) FROM cards WHERE code = k.code) used,
  COUNT(IF(p.status = 'paid', 1, NULL)) sold, COALESCE(SUM(IF(p.status = 'paid', p.amount, 0)), 0) income,
  COALESCE(SUM(IF(${DUE}, p.commission, 0)), 0) due,
  COALESCE(SUM(IF(p.status = 'paid' AND p.commission_paid_at IS NULL, p.commission, 0)), 0) unpaid,
  COALESCE(SUM(IF(p.commission_paid_at IS NOT NULL, p.commission, 0)), 0) paid_out
  FROM codes k LEFT JOIN payments p ON p.code = k.code LEFT JOIN cards c ON c.id = p.card_id GROUP BY k.code ORDER BY k.created_at DESC, k.code`);
/** ปิดยอดเฉพาะเมื่อยอดค้างตรงกับที่แอดมินเห็นบนจอ กันยอดที่เพิ่งเข้ามาถูกปิดไปทั้งที่ยังไม่ได้โอน */
export async function payout(code, amount) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const [rows] = await c.query(`SELECT p.id, p.commission FROM payments p JOIN cards c ON c.id = p.card_id WHERE p.code = ? AND ${DUE} FOR UPDATE`, [code]);
    const ok = rows.length > 0 && rows.reduce((n, r) => n + r.commission, 0) === amount;
    if (ok) await c.query('UPDATE payments SET commission_paid_at = UTC_TIMESTAMP() WHERE id IN (?)', [rows.map((r) => r.id)]);
    await (ok ? c.commit() : c.rollback()); return ok;
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}
