import { query } from '../db.js';

export const count = async (day) => (await query('SELECT n FROM chat_days WHERE day = :day', { day }))[0]?.n ?? 0;
/** จองหนึ่งข้อความของวันนี้ คืน false เมื่อเต็มโควตา เงื่อนไขอยู่ใน SQL เดียวจึงไม่เกินแม้ถามพร้อมกัน */
export async function take(day, max) {
  await query('INSERT IGNORE INTO chat_days (day, n) VALUES (:day, 0)', { day });
  return (await query('UPDATE chat_days SET n = n + 1 WHERE day = :day AND n < :max', { day, max })).affectedRows === 1;
}
