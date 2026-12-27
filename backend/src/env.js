import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });
const e = process.env;
for (const k of ['DB_NAME', 'DB_USER']) if (!e[k]) throw new Error(`ยังไม่ได้ตั้งค่า ${k} ในไฟล์ .env`);

const dataKey = Buffer.from(e.DATA_KEY || '', 'base64');
if (dataKey.length !== 32) throw new Error('DATA_KEY ใน .env ต้องเป็น base64 ของข้อมูล 32 ไบต์ สร้างด้วย openssl rand -base64 32');

export const env = {
  root, port: e.PORT || 4000,
  db: { host: e.DB_HOST || 'localhost', port: Number(e.DB_PORT || 3306), database: e.DB_NAME, user: e.DB_USER, password: e.DB_PASSWORD || '' },
  origins: (e.WEB_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  uploads: path.resolve(root, e.UPLOAD_DIR || './uploads'),
  slips: path.resolve(root, e.SLIP_DIR || './slips'),
  apiUrl: (e.API_URL || `http://localhost:${e.PORT || 4000}`).replace(/\/$/, ''),
  dataKey,
  trustProxy: Number(e.TRUST_PROXY || 1),
  minimaxUrl: (e.MINIMAX_URL || 'https://api.minimax.io/v1').replace(/\/$/, ''),
  freePublish: e.FREE_PUBLISH === 'true',
};
