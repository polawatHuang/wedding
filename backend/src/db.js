import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({ ...env.db, connectionLimit: 5, queueLimit: 300, charset: 'utf8mb4_unicode_ci', timezone: 'Z', namedPlaceholders: true, stringifyObjects: true });
// ทำงานเป็น UTC เสมอ ไม่ขึ้นกับเวลาของเครื่อง hosting
pool.on('connection', (c) => c.query("SET time_zone = '+00:00'"));
export const query = async (sql, params = {}) => (await pool.query(sql, params))[0];
