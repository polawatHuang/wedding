import express from 'express';
import { rateLimit } from 'express-rate-limit';

export const limit = (max, minutes) => rateLimit({ windowMs: minutes * 6e4, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: { code: 'slow_down', message: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่' } } });
export const json = express.json({ limit: '150kb' });
export const busy = (res) => res.status(503).set('Retry-After', '3').json({ error: { code: 'busy', message: 'มีคนใช้งานพร้อมกันเยอะ รอสักครู่แล้วลองใหม่' } });
/* งานค้างเกินที่เครื่องไหวให้ตอบกลับทันที ดีกว่าปล่อยให้ทุกคนรอจนล่มทั้งระบบ */
let now = 0; export const MAX_NOW = 250;
export function shed(req, res, next) { if (now >= MAX_NOW) return busy(res); now += 1; res.once('close', () => { now -= 1; }); return next(); }
