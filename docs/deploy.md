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
   - `DATA_KEY` = ผลของ `openssl rand -base64 32` เก็บสำรองแยกจากฐานข้อมูล หายแล้วเปิดสลิปและ API key เดิมไม่ได้
   - `API_URL` = `https://api.โดเมนของคุณ`
   - `UPLOAD_DIR` และ `SLIP_DIR` = โฟลเดอร์ที่แอปเขียนได้และอยู่นอก Document root
6. Run script `db:migrate` ต้องลงท้ายด้วย `database is up to date` (รันทุกครั้งที่อัปเดตโค้ด)
7. สร้างผู้ดูแล: Run script `admin:create` รหัสผ่านสุ่มแสดงครั้งเดียว จดไว้ (รันซ้ำ = ตั้งรหัสใหม่) เพิ่มคนอื่นหรือเปลี่ยนรหัสทีหลังทำได้ที่ `/admin` แท็บ "ผู้ดูแล" สคริปต์นี้ใช้เมื่อลืมรหัสทุกคน
8. ใส่ใน Additional nginx directives: `client_max_body_size 6m;`
9. Restart App แล้วตรวจ `https://api.โดเมนของคุณ/api/health` ต้องได้ `{"ok":true}` และ `/.env` `/package.json` ต้องได้ 403 หรือ 404

**สำรองข้อมูล:** ฐานข้อมูล `UPLOAD_DIR` และ `SLIP_DIR` ต้องสำรองคู่กัน รูปลูกค้าอยู่ในโฟลเดอร์ ไม่ได้อยู่ในฐานข้อมูล

**โฮสต์ปิดแอปเมื่อว่าง:** ถ้าการ์ดเปิดครั้งแรกช้า ให้ผู้ให้บริการตั้ง `PassengerMinInstances 1` หรือเพิ่ม `PassengerPoolIdleTime` ห้ามเก็บสถานะเกมในหน่วยความจำของแอป ต้องอยู่ในฐานข้อมูลเสมอ

## 2. หน้าเว็บ: Vercel
1. Import repo นี้ ตั้ง **Root Directory** = `frontend` (Framework: Next.js ตรวจให้เอง)
2. Environment Variables: `API_URL` = `https://api.โดเมนของคุณ` และ `SITE_URL` = `https://โดเมนหน้าเว็บ`
3. Deploy แล้วผูกโดเมน จากนั้นใส่โดเมนนั้นใน `WEB_ORIGINS` ของหลังบ้านและ Restart App

## 3. ตั้งค่าขาย (ที่ `https://โดเมนหน้าเว็บ/admin`)
1. **รับเงิน:** ใส่พร้อมเพย์ ชื่อบัญชี และช่องทางติดต่อ ถ้ายังไม่ตั้ง Slip2Go ระบบรับสลิปได้และรอผู้ดูแลกดอนุมัติ
2. **Slip2Go:** ใส่ API URL กับ Secret Key จากหน้าเชื่อมต่อ API ประเภทบัญชี และเลขบัญชีที่ปรากฏในสลิป แล้วโอนจริงหนึ่งครั้งเพื่อทดสอบ ถ้า Slip2Go จำกัด IP ให้ใส่ IP ของเครื่อง Plesk
3. **LINE Login:** สร้าง channel แบบ LINE Login (Web app) ใส่ Callback URL ที่หน้า `/admin` แสดง แล้วกด Publish channel
4. **เริ่มเก็บเงิน:** แท็บ "ตั้งค่า" กด "ปิดใช้ฟรี" มีผลทันที ไม่ต้อง Restart (กดแล้วค่านี้ชนะ `FREE_PUBLISH` ใน `.env`)
5. **ประวัติ:** แท็บ "ประวัติ" บอกว่าใครทำอะไร เมื่อไร

## 4. ให้ Google เจอหน้าขาย
1. เปิด `https://โดเมนหน้าเว็บ/sitemap.xml` ทุกลิงก์ต้องเป็นโดเมนจริง ถ้าไม่ใช่ให้แก้ `SITE_URL` แล้ว Redeploy
2. เพิ่มเว็บใน Google Search Console แล้วส่ง `sitemap.xml`
3. ราคาบนหน้าขายตามค่าในหน้า `/admin` ภายใน 5 นาที

## 5. ตรวจหลังติดตั้ง
ทำการ์ด 1 ใบ → เปลี่ยนรูป → สร้างลิงก์ → เปิดลิงก์บนมือถืออีกเครื่อง → ตอบรับ → เห็นคำตอบในหน้า "ส่งการ์ด" → ส่งลิงก์ใน LINE ต้องเห็นชื่อและรูปซอง
