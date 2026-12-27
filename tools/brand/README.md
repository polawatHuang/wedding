# โลโก้

ไฟล์พร้อมใช้อยู่ที่ `frontend/public/brand/` (`gold` สีหลัก · `wine` บนพื้นอ่อน · `white` บนพื้นเข้ม)

| ไฟล์ | ใช้ที่ |
|---|---|
| `mark-*` | ตัว JQ กับกิ่งใบ |
| `logo-*` | โลโก้เต็ม มีชื่อร้านและจังหวัด |
| `header-*` | แนวนอน หัวเว็บและท้ายเว็บ |
| `avatar.png` `avatar-light.png` | รูปโปรไฟล์ LINE OA, TikTok, Facebook |

แก้รูปทรงหรือสี: `python logo.py <โฟลเดอร์ฟอนต์> <โฟลเดอร์ออก>` ต้องมี `numpy` `fonttools` `uharfbuzz` และฟอนต์ OFL จาก google/fonts: `PlayfairDisplay[wght].ttf` (บันทึกชื่อ `Playfair.ttf`) และ `Trirong-Medium.ttf` ไอคอนแท็บอยู่ที่ `frontend/app/icon.svg`
