/* เปิด API พร้อมฐานข้อมูลจำลอง ไม่ต้องติดตั้ง MySQL ข้อมูลหายเมื่อปิด */
import { createDB } from 'mysql-memory-server';

const db = await createDB({ dbName: 'wedding', logLevel: 'ERROR' });
Object.assign(process.env, { DB_HOST: '127.0.0.1', DB_PORT: String(db.port), DB_NAME: 'wedding', DB_USER: db.username, DB_PASSWORD: '', PORT: process.env.PORT || '4000', UPLOAD_DIR: './tmp/uploads', SLIP_DIR: './tmp/slips', DATA_KEY: Buffer.alloc(32, 7).toString('base64'), FREE_PUBLISH: process.env.FREE_PUBLISH ?? 'true', WEB_ORIGINS: process.env.WEB_ORIGINS || 'http://localhost:3000' });
const { migrate } = await import('../src/migrate.js'); await migrate();
// บัญชีสำหรับลองหน้า /admin ในเครื่องเท่านั้น ฐานข้อมูลนี้หายเมื่อปิด
const { createAdmin } = await import('../src/services/auth.js'); await createAdmin('admin', 'local-only-password'); console.log('admin (เครื่องนี้เท่านั้น): admin / local-only-password');
await import('../src/server.js');
