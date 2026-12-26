# ติดตั้ง

## 1. หลังบ้าน: Atom Hosting (Plesk)
1. สร้างโดเมนย่อย เช่น `api.โดเมนของคุณ` เปิด SSL และบังคับ HTTPS
2. สร้างฐานข้อมูล MySQL 8 (หรือ MariaDB 10.6 ขึ้นไป) จดชื่อ ผู้ใช้ รหัสผ่าน
3. นำโฟลเดอร์ `backend/` ขึ้น ไม่ต้องอัปโหลด `node_modules`
4. Plesk > Node.js ตั้งค่า

| ช่อง | ค่า |
|---|---|
| Node.js version | 22 |
| Application root | โฟลเดอร์ `backend` |
| Document root | โฟลเดอร์ย่อย `backend/public` (โฟลเดอร์ว่าง) |
| Application startup file | `app.cjs` |
| Application mode | production |

5. กด NPM install แล้วสร้าง `.env` จาก `.env.example`
   - `WEB_ORIGINS` = โดเมนหน้าเว็บบน Vercel ถ้าไม่ตรง หน้าเว็บจะเรียก API ไม่ได้
   - `UPLOAD_DIR` = โฟลเดอร์ที่แอปเขียนได้และอยู่นอก Document root
6. Run script `db:migrate` ต้องลงท้ายด้วย `database is up to date` (รันทุกครั้งที่อัปเดตโค้ด)
7. ใส่ใน Additional nginx directives: `client_max_body_size 5m;`
8. Restart App แล้วตรวจ `https://api.โดเมนของคุณ/api/health` ต้องได้ `{"ok":true}` และ `/.env` `/package.json` ต้องได้ 403 หรือ 404

**สำรองข้อมูล:** ฐานข้อมูลกับ `UPLOAD_DIR` ต้องสำรองคู่กัน รูปลูกค้าอยู่ในโฟลเดอร์ ไม่ได้อยู่ในฐานข้อมูล

**โฮสต์ปิดแอปเมื่อว่าง:** ถ้าการ์ดเปิดครั้งแรกช้า ให้ผู้ให้บริการตั้ง `PassengerMinInstances 1` หรือเพิ่ม `PassengerPoolIdleTime` ห้ามเก็บสถานะเกมในหน่วยความจำของแอป ต้องอยู่ในฐานข้อมูลเสมอ

## 2. หน้าเว็บ: Vercel
1. Import repo นี้ ตั้ง **Root Directory** = `frontend` (Framework: Next.js ตรวจให้เอง)
2. Environment Variables: `API_URL` = `https://api.โดเมนของคุณ`
3. Deploy แล้วผูกโดเมน จากนั้นใส่โดเมนนั้นใน `WEB_ORIGINS` ของหลังบ้านและ Restart App

## 3. ตรวจหลังติดตั้ง
ทำการ์ด 1 ใบ → เปลี่ยนรูป → สร้างลิงก์ → เปิดลิงก์บนมือถืออีกเครื่อง → ตอบรับ → เห็นคำตอบในหน้า "ส่งการ์ด" → ส่งลิงก์ใน LINE ต้องเห็นชื่อและรูปซอง
