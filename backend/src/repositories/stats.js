import { query } from '../db.js';

/* ทุกช่วงเวลานับตามวันไทย ฐานข้อมูลเก็บ UTC จึงบวก 7 ชั่วโมงก่อนตัดวัน */
const day = (c) => `DATE_FORMAT(DATE_ADD(${c}, INTERVAL 7 HOUR), '%Y-%m-%d')`;
const since = (c) => `${c} >= DATE_SUB(:from, INTERVAL 7 HOUR)`;
export const hit = (d, step, source) => query('INSERT INTO visit_days (day, step, source, n) VALUES (:d, :step, :source, 1) ON DUPLICATE KEY UPDATE n = n + 1', { d, step, source });
export const visits = (from) => query("SELECT step, source, SUM(n) n FROM visit_days WHERE day >= :from GROUP BY step, source", { from });
export const published = (from) => query(`SELECT source, COUNT(*) n FROM cards WHERE ${since('published_at')} GROUP BY source`, { from });
export const paid = (from) => query(`SELECT c.source, COUNT(*) n, SUM(p.amount) baht FROM payments p JOIN cards c ON c.id = p.card_id WHERE p.status = 'paid' AND ${since('p.decided_at')} GROUP BY c.source`, { from });
export const perDay = (from) => query(`SELECT ${day('decided_at')} d, COUNT(*) n, SUM(amount) baht FROM payments WHERE status = 'paid' AND ${since('decided_at')} GROUP BY d`, { from });
