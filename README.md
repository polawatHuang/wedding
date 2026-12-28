# JQ Wedding สมุทรปราการ: การ์ดแต่งงานออนไลน์

ลูกค้าใส่ชื่อสองคน เปิดซองดูการ์ดของตัวเอง แตะแก้ได้ทุกจุด แล้วส่งลิงก์ให้แขก ขาย 999 บาทต่องาน จ่ายครั้งเดียว

| ส่วน | เทคโนโลยี | อยู่ที่ |
|---|---|---|
| หน้าเว็บ | Next.js บน Vercel | `frontend/` |
| หลังบ้าน | JavaScript REST API (Express) + MySQL บน Atom Hosting (Plesk) | `backend/` |
| ชุดสีของธีม | สคริปต์สร้างรูป | `tools/bake_skins.py` |
| ภาพ 3D ทุกธีม | สคริปต์ Blender | `tools/render3d/` |
| โค้ดรุ่นเดิม | เก็บไว้อ้างอิง ไม่ได้ใช้ | `legacy/` |

## ลองในเครื่อง
```bash
npm run setup
npm run dev:api    # API + MySQL จำลอง ที่พอร์ต 4000 ข้อมูลหายเมื่อปิด
npm run dev:web    # เปิด http://localhost:3000 (อีกหน้าต่าง)
npm test
```

ติดตั้งจริง: [docs/deploy.md](docs/deploy.md) · แผนฟีเจอร์ให้ว้าว: [docs/wow.md](docs/wow.md) · อะไรสวยอะไรไม่สวย (อ่านก่อนทำธีม): [docs/taste.md](docs/taste.md) · หน้าแก้การ์ด: [frontend/README.md](frontend/README.md)

## หน้าในระบบ
`/` หน้าขาย · `/create` ทำการ์ด · `/my` งานของฉัน · `/games` เกม · `/articles` บทความ · `/live` ห้องคุมเกม · `/demo/<ธีม>` การ์ดตัวอย่าง · `/refund` เงื่อนไขคืนเงิน · `/terms` ข้อตกลง · `/privacy` ข้อมูลส่วนตัว · `/w/<ชื่อ>` การ์ดแขก · `/w/<ชื่อ>/checkin` แขกเช็กอินหน้างาน · `/door` จอต้อนรับและป้ายคิวอาร์ (เจ้าของงาน) · `/w/<ชื่อ>/play` มือถือแขกในเกม · `/w/<ชื่อ>/screen` จอใหญ่ · `/admin` ผู้ดูแล (ในเครื่อง: admin / local-only-password)

ทดสอบโหลดเกมในเครื่อง: `node backend/scripts/load-test.js 300`
