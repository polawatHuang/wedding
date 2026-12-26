/* สร้างผู้ดูแลหรือตั้งรหัสใหม่: npm run admin:create -- ชื่อผู้ใช้ (รหัสสุ่มแสดงครั้งเดียว) */
import { pool } from '../src/db.js';
import { token } from '../src/crypto.js';
import { createAdmin } from '../src/services/auth.js';

const name = process.argv[2] || 'admin';
try { const p = token(12); await createAdmin(name, p); console.log(`ผู้ใช้: ${name}\nรหัสผ่าน: ${p}\nจดไว้ตอนนี้ จะไม่แสดงอีก`); } catch (e) { console.error(e.message); process.exitCode = 1; } finally { await pool.end(); }
