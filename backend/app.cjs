// จุดเริ่มต้นสำหรับ Plesk/Passenger ซึ่งโหลดไฟล์แบบ CommonJS
// โฮสต์ปิดแอปเมื่อว่างไม่กี่วินาที การเปิดใหม่จึงต้องเร็ว เก็บโค้ดที่คอมไพล์แล้วไว้ใช้รอบหน้า
try { require('node:module').enableCompileCache(require('node:path').join(__dirname, 'tmp', 'compile-cache')); } catch { /* ไม่มีสิทธิ์เขียนก็ทำงานต่อได้ */ }
import('./src/server.js').catch((err) => { console.error(err.message); process.exit(1); });
