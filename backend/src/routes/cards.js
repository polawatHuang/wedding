import express from 'express';
import rateLimit from 'express-rate-limit';
import * as c from '../controllers/cards.js';

const limit = (max, minutes) => rateLimit({ windowMs: minutes * 6e4, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: { code: 'slow_down', message: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่' } } });
const json = express.json({ limit: '150kb' });
export const cards = express.Router();
cards.post('/cards', limit(20, 60), json, c.create);
cards.use('/cards/:id', limit(600, 10), c.requireOwner);
cards.get('/cards/:id', c.read);
cards.put('/cards/:id', json, c.save);
cards.post('/cards/:id/images', express.raw({ type: ['image/jpeg', 'image/png'], limit: '3mb' }), c.addImage);
cards.post('/cards/:id/publish', json, c.publish);
cards.get('/cards/:id/rsvps', c.replies);
cards.get('/public/:slug', c.open);
// แขกในงานอาจใช้ไวไฟเดียวกัน จึงให้ตอบได้มากต่อหนึ่ง IP
cards.post('/public/:slug/rsvp', limit(200, 10), json, c.reply);
