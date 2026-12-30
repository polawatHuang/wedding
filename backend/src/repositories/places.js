import { query } from '../db.js';

export const count = async (day) => (await query('SELECT n FROM place_days WHERE day = :day', { day }))[0]?.n ?? 0;
/** จองหนึ่งครั้งของวันนี้ คืน false เมื่อเต็มโควตา เงื่อนไขอยู่ใน SQL เดียวจึงไม่เกินแม้พิมพ์พร้อมกันหลายคน */
export async function take(day, max) {
  await query('INSERT IGNORE INTO place_days (day, n) VALUES (:day, 0)', { day });
  return (await query('UPDATE place_days SET n = n + 1 WHERE day = :day AND n < :max', { day, max })).affectedRows === 1;
}
