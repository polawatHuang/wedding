import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './env.js';
import { query } from './db.js';
import { AppError } from './errors.js';
import { accounts } from './routes/accounts.js';
import { cards } from './routes/cards.js';
import { busy, limit, shed } from './routes/common.js';

export const app = express();
app.set('trust proxy', env.trustProxy);
// หน้าเว็บอยู่คนละโดเมน (Vercel) จึงต้องเปิดให้โหลดรูปข้ามโดเมนได้
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(shed);
app.use('/files', limit(20000, 1), express.static(env.uploads, { maxAge: '365d', immutable: true, index: false, redirect: false, dotfiles: 'deny' }), (req, res) => res.sendStatus(404));
app.use(cors({ origin: env.origins, allowedHeaders: ['Content-Type', 'X-Edit-Key', 'X-Player', 'Authorization', 'X-Session'], methods: ['GET', 'POST', 'PUT', 'DELETE'], maxAge: 86400 }));
// เพดานรวมต่อ IP กันยิงรัว ๆ หน้าแขกกับห้องเกมสูงกว่า เพราะแขกทั้งงานและเซิร์ฟเวอร์ของหน้าเว็บใช้ IP ร่วมกัน
app.use('/api/public', limit(30000, 1)); const flood = limit(1200, 1); app.use('/api', (req, res, next) => (req.path.startsWith('/public/') ? next() : flood(req, res, next)));
app.get('/api/health', async (req, res) => { await query('SELECT 1'); res.json({ ok: true }); });
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, accounts, cards);
app.use((req, res) => res.status(404).json({ error: { code: 'not_found', message: 'ไม่พบหน้านี้' } }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: { code: 'too_large', message: 'ข้อมูลใหญ่เกินไป ลองใช้รูปที่เล็กลง' } });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: { code: 'bad_request', message: 'ข้อมูลไม่ถูกต้อง ลองใหม่อีกครั้ง' } });
  if (err.message === 'Queue limit reached.') return busy(res);
  console.error(req.method, req.path, err.code || '', err.message);
  return res.status(500).json({ error: { code: 'server', message: 'ระบบขัดข้อง ลองใหม่อีกครั้งในอีกสักครู่' } });
});
