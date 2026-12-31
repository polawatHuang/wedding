import express from 'express';
import * as c from '../controllers/cards.js';
import * as g from '../controllers/game.js';
import * as a from '../controllers/accounts.js';
import { json, limit } from './common.js';

export const cards = express.Router();
// เน็ตมือถือหลายคนใช้ IP เดียวกัน เพดานจึงต้องเผื่อ
cards.post('/cards', limit(60, 60), json, c.create);
cards.use('/cards/:id', limit(600, 10), c.requireOwner);
cards.get('/cards/:id', c.read);
cards.put('/cards/:id', json, c.save);
cards.delete('/cards/:id', c.remove);
// ไฟล์ใหญ่ กินดิสก์จริง จึงมีเพดานแยก
cards.post('/cards/:id/images', limit(240, 60), express.raw({ type: ['image/jpeg', 'image/png'], limit: '3mb' }), c.addImage);
cards.post('/cards/:id/song', limit(20, 60), express.raw({ type: ['audio/*', 'video/mp4', 'application/octet-stream'], limit: '12mb' }), c.addSong);
cards.post('/cards/:id/publish', json, c.publish);
cards.post('/cards/:id/claim', a.claim);
cards.post('/cards/:id/key', a.newKey);
cards.get('/cards/:id/pay', a.payStatus);
cards.put('/cards/:id/code', json, a.payCode);
cards.post('/cards/:id/pay', limit(30, 60), express.raw({ type: ['image/jpeg', 'image/png'], limit: '5mb' }), a.paySlip);
cards.get('/cards/:id/rsvps', c.replies);
cards.delete('/cards/:id/rsvps/:rid', c.dropReply);
cards.get('/cards/:id/checkins', c.arrived);
cards.post('/cards/:id/checkins', json, c.addArrived);
cards.delete('/cards/:id/checkins', c.clearArrived);
cards.delete('/cards/:id/checkins/:kid', c.dropArrived);
cards.get('/cards/:id/review', c.review);
cards.put('/cards/:id/review', limit(30, 60), json, c.sendReview);
cards.delete('/cards/:id/review', c.dropReview);
cards.get('/cards/:id/game', g.owner);
cards.put('/cards/:id/game', json, g.saveSetup);
cards.post('/cards/:id/game', json, g.act);
cards.get('/public/:slug', c.open);
// แขกในงานอาจใช้ไวไฟเดียวกัน จึงให้ตอบได้มากต่อหนึ่ง IP
cards.post('/public/:slug/rsvp', limit(200, 10), json, c.reply);
// แขกมาถึงพร้อมกันและใช้ไวไฟของงาน เพดานจึงสูงเท่าการเข้าห้องเกม
cards.post('/public/:slug/checkin', limit(1500, 10), json, g.requireGuest, c.arrive);
// ห้องเกม: ทุกเครื่องถามสถานะราววินาทีละครั้ง และแขกทั้งงานอาจออกเน็ตด้วย IP เดียว จึงจำกัดเฉพาะการเข้าห้อง
cards.use('/public/:slug/game', g.requireGuest);
cards.get('/public/:slug/game', g.open);
cards.post('/public/:slug/game/join', limit(1500, 10), json, g.join);
cards.get('/public/:slug/game/me', g.me);
cards.post('/public/:slug/game/answer', json, g.answer);
cards.post('/public/:slug/game/bingo', g.bingo);
