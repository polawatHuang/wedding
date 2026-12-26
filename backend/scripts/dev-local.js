/* เปิด API พร้อมฐานข้อมูลจำลอง ไม่ต้องติดตั้ง MySQL ข้อมูลหายเมื่อปิด */
import { createDB } from 'mysql-memory-server';

const db = await createDB({ dbName: 'wedding', logLevel: 'ERROR' });
Object.assign(process.env, { DB_HOST: '127.0.0.1', DB_PORT: String(db.port), DB_NAME: 'wedding', DB_USER: db.username, DB_PASSWORD: '', PORT: process.env.PORT || '4000', UPLOAD_DIR: './tmp/uploads', FREE_PUBLISH: process.env.FREE_PUBLISH ?? 'true', WEB_ORIGINS: process.env.WEB_ORIGINS || 'http://localhost:3000' });
const { migrate } = await import('../src/migrate.js'); await migrate();
await import('../src/server.js');
