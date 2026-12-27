import express from 'express';
import * as a from '../controllers/accounts.js';
import { json, limit } from './common.js';

export const accounts = express.Router();
accounts.get('/config', a.config);
// มือถือหลายคนใช้ IP เดียวกัน เพดานต่อ IP จึงไม่ต่ำเกินไป ค่าใช้จ่ายรวมคุมด้วยโควตาต่อวันในหน้า /admin
accounts.post('/chat', limit(40, 10), json, a.chatReply);
accounts.get('/auth/line/start', limit(60, 10), a.lineStart);
accounts.get('/auth/line/callback', limit(60, 10), a.lineCallback);
accounts.post('/auth/line/exchange', limit(60, 10), json, a.exchange);
accounts.post('/auth/sign-out', a.signOut);
accounts.get('/me/cards', a.requireUser, a.myCards);
accounts.post('/admin/login', limit(10, 15), json, a.adminLogin);
accounts.use('/admin', a.requireAdmin);
accounts.get('/admin/overview', a.overview);
accounts.put('/admin/settings', json, a.saveSettings);
accounts.post('/admin/chat-test', limit(10, 5), a.chatTest);
accounts.get('/admin/payments', a.payments);
accounts.post('/admin/payments/:pid/refund', a.refund);
accounts.get('/admin/payments/:pid/slip', a.slip);
accounts.post('/admin/payments/:pid', json, a.decide);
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
accounts.get('/admin/history', a.history);
