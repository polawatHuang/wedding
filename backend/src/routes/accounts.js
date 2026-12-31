import express from 'express';
import * as a from '../controllers/accounts.js';
import { json, limit } from './common.js';

export const accounts = express.Router();
// ภาษาไทยหนึ่งตัวใช้ 3 ไบต์ บทความยาวเต็มที่จึงใหญ่กว่าคำขอทั่วไป
const article = express.json({ limit: '300kb' });
accounts.get('/config', a.config);
// เนื้อหาสาธารณะ เซิร์ฟเวอร์ของหน้าเว็บดึงแทนผู้อ่าน
accounts.get('/articles', a.news);
accounts.get('/articles/:slug', a.newsOne);
accounts.get('/reviews', a.reviewLive);
accounts.get('/codes/:code', limit(60, 10), a.codeCheck);
accounts.post('/hit', limit(120, 10), json, a.hit);
// คนเดียวเปิดหลายหน้าและส่งทั้งตอนเข้าและออก เพดานจึงสูงกว่า /hit
accounts.post('/view', limit(400, 10), json, a.view);
// มือถือหลายคนใช้ IP เดียวกัน เพดานต่อ IP จึงไม่ต่ำเกินไป ค่าใช้จ่ายรวมคุมด้วยโควตาต่อวันในหน้า /admin
accounts.post('/chat', limit(40, 10), json, a.chatReply);
// พิมพ์หนึ่งชื่อเรียกหลายครั้ง เพดานจึงสูงกว่าแชต ค่าใช้จ่ายรวมคุมด้วยโควตาต่อวัน
accounts.post('/places', limit(150, 10), json, a.placeSearch);
accounts.post('/places/link', limit(20, 10), json, a.placeLink);
// ค้นเพลงมีโควตาฟรีทั้งเว็บวันละไม่ถึงร้อยครั้ง คนเดียวต้องใช้หมดไม่ได้
accounts.post('/songs', limit(12, 10), json, a.songSearch);
accounts.post('/songs/name', limit(30, 10), json, a.songName);
accounts.get('/auth/line/start', limit(60, 10), a.lineStart);
accounts.get('/auth/line/callback', limit(60, 10), a.lineCallback);
accounts.post('/auth/line/exchange', limit(60, 10), json, a.exchange);
accounts.post('/auth/sign-out', a.signOut);
accounts.get('/me/cards', a.requireUser, a.myCards);
accounts.delete('/me', limit(20, 15), a.requireUser, a.leave);
accounts.post('/admin/login', limit(10, 15), json, a.adminLogin);
accounts.use('/admin', a.requireAdmin);
accounts.get('/admin/overview', a.overview);
accounts.put('/admin/settings', limit(30, 15), json, a.saveSettings);
accounts.post('/admin/chat-test', limit(10, 5), a.chatTest);
accounts.post('/admin/places-test', limit(10, 5), a.placeTest);
accounts.post('/admin/songs-test', limit(5, 5), a.songTest);
accounts.get('/admin/payments', a.payments);
accounts.post('/admin/payments/:pid/refund', a.refund);
accounts.get('/admin/payments/:pid/slip', a.slip);
accounts.post('/admin/payments/:pid', json, a.decide);
accounts.get('/admin/stats', a.report);
accounts.get('/admin/articles', a.newsList);
accounts.post('/admin/articles', limit(60, 15), article, a.newsAdd);
accounts.post('/admin/articles/images', limit(120, 15), express.raw({ type: ['image/jpeg', 'image/png'], limit: '3mb' }), a.newsImage);
accounts.get('/admin/articles/:nid', a.newsGet);
accounts.put('/admin/articles/:nid', limit(240, 15), article, a.newsSave);
accounts.post('/admin/articles/:nid/live', limit(60, 15), json, a.newsLive);
accounts.delete('/admin/articles/:nid', a.newsRemove);
accounts.get('/admin/reviews', a.reviewList);
accounts.post('/admin/reviews', limit(60, 15), json, a.reviewAdd);
accounts.put('/admin/reviews/:rid', limit(240, 15), json, a.reviewSave);
accounts.delete('/admin/reviews/:rid', a.reviewRemove);
accounts.get('/admin/codes', a.codeList);
accounts.post('/admin/codes', json, a.codeAdd);
accounts.put('/admin/codes/:code', json, a.codeSet);
accounts.post('/admin/codes/:code/payout', json, a.codePayout);
accounts.get('/admin/cards', a.search);
accounts.post('/admin/cards/:cid/grant', a.grant);
accounts.delete('/admin/cards/:cid', a.remove);
// ทุกเส้นทางนี้ต้องยืนยันรหัสผ่าน จึงจำกัดจำนวนครั้งร่วมกันกันการเดา
const guess = limit(20, 15);
accounts.get('/admin/admins', a.adminList);
accounts.post('/admin/admins', guess, json, a.adminAdd);
accounts.post('/admin/admins/:aid/reset', guess, json, a.adminReset);
accounts.delete('/admin/admins/:aid', guess, json, a.adminRemove);
accounts.put('/admin/password', guess, json, a.myPassword);
accounts.post('/admin/2fa/start', guess, json, a.twofaStart);
accounts.post('/admin/2fa/on', guess, json, a.twofaOn);
accounts.post('/admin/2fa/off', guess, json, a.twofaOff);
accounts.get('/admin/history', a.history);
