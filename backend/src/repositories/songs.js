import { query } from '../db.js';

export const count = async (day) => (await query('SELECT n FROM song_days WHERE day = :day', { day }))[0]?.n ?? 0;
/** จองหนึ่งครั้งของวันนี้ คืน false เมื่อเต็มโควตา เงื่อนไขอยู่ใน SQL เดียวจึงไม่เกินแม้ค้นพร้อมกันหลายคน */
export async function take(day, max) {
  await query('INSERT IGNORE INTO song_days (day, n) VALUES (:day, 0)', { day });
  return (await query('UPDATE song_days SET n = n + 1 WHERE day = :day AND n < :max', { day, max })).affectedRows === 1;
}
// YouTube ให้เก็บผลค้นหาไว้ได้ไม่เกิน 30 วัน
export async function found(q) { const r = (await query('SELECT list FROM song_finds WHERE q = :q AND created_at > NOW() - INTERVAL 29 DAY', { q }))[0]; return r && (typeof r.list === 'string' ? JSON.parse(r.list) : r.list); }
export async function keep(q, list) {
  await query('DELETE FROM song_finds WHERE created_at < NOW() - INTERVAL 29 DAY');
  await query('REPLACE INTO song_finds (q, list) VALUES (:q, :list)', { q, list: JSON.stringify(list) });
}
