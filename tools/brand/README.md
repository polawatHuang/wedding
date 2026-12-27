# โลโก้

ไฟล์พร้อมใช้อยู่ที่ `frontend/public/brand/` (`gold` สีหลัก · `wine` บนพื้นอ่อน · `white` บนพื้นเข้ม)

| ไฟล์ | ใช้ที่ |
|---|---|
| `mark-*` | ตัว WW อย่างเดียว |
| `logo-*` / `logo-th-*` | โลโก้เต็ม อังกฤษ / มีชื่อไทย |
| `header-*` | แนวนอน หัวเว็บและท้ายเว็บ |
| `avatar.png` `avatar-light.png` | รูปโปรไฟล์ LINE OA, TikTok, Facebook |

แก้รูปทรงหรือสี: `python logo.py <โฟลเดอร์ฟอนต์> <โฟลเดอร์ออก>` ต้องมี `numpy` `fonttools` `uharfbuzz` และฟอนต์ OFL จาก google/fonts: `Cinzel.ttf` `Jost.ttf` `Trirong-Medium.ttf` ไอคอนแท็บอยู่ที่ `frontend/app/icon.svg`
