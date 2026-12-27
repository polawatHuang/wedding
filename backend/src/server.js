import { env } from './env.js';
import { app } from './app.js';

const server = app.listen(env.port, () => console.log(`wedding api: ${env.port}`));
// ตัดการเชื่อมต่อที่เปิดค้างไว้เฉย ๆ คนละนิดจนเต็ม (slowloris) เวลารวมเผื่อเน็ตมือถืออัปโหลดรูปช้า
server.headersTimeout = 15e3; server.requestTimeout = 120e3; server.keepAliveTimeout = 5e3; server.maxRequestsPerSocket = 1000;
