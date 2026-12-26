import express from 'express';
import { rateLimit } from 'express-rate-limit';

export const limit = (max, minutes) => rateLimit({ windowMs: minutes * 6e4, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: { code: 'slow_down', message: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่' } } });
export const json = express.json({ limit: '150kb' });
