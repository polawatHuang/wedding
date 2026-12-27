-- เปิดช่วง Open Beta: ลูกค้าสร้างลิงก์ส่งแขกได้โดยไม่ต้องจ่าย ไม่ว่า .env เดิมตั้งไว้อย่างไร
-- รันครั้งเดียว หลังจากนี้ผู้ดูแลเปิดปิดเองที่หน้า /admin
INSERT INTO settings (name, value) VALUES ('free', 'true') ON DUPLICATE KEY UPDATE value = 'true';
