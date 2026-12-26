# การ์ดแต่งงานออนไลน์

ลูกค้าใส่ชื่อสองคน เปิดซองดูการ์ดของตัวเอง แตะแก้ได้ทุกจุด แล้วส่งลิงก์ให้แขก ขาย 999 บาทต่องาน จ่ายครั้งเดียว

| ส่วน | เทคโนโลยี | อยู่ที่ |
|---|---|---|
| หน้าเว็บ | Next.js บน Vercel | `frontend/` |
| หลังบ้าน | JavaScript REST API (Express) + MySQL บน Atom Hosting (Plesk) | `backend/` |
| ชุดสีของธีม | สคริปต์สร้างรูป | `tools/bake_skins.py` |
| โค้ดรุ่นเดิม | เก็บไว้อ้างอิง ไม่ได้ใช้ | `legacy/` |

## ลองในเครื่อง
```bash
npm run setup
npm run dev:api    # API + MySQL จำลอง ที่พอร์ต 4000 ข้อมูลหายเมื่อปิด
npm run dev:web    # เปิด http://localhost:3000 (อีกหน้าต่าง)
npm test
```

ติดตั้งจริง: [docs/deploy.md](docs/deploy.md) · แผนฟีเจอร์ให้ว้าว: [docs/wow.md](docs/wow.md) · หน้าแก้การ์ด: [frontend/README.md](frontend/README.md)

## ยังไม่มี
สมาชิก (LINE Login), การจ่ายเงิน, เกม, ธีมที่ 2–3 ตอนนี้เจ้าของการ์ดยืนยันตัวด้วยลิงก์แก้ไข และปิดการเผยแพร่ไว้จนกว่าจะตั้ง `FREE_PUBLISH=true`
