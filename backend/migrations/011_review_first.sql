-- owes_review = เปิดลิงก์จากห้องเกมช่วงทดลอง ยังไม่ได้รีวิว ต้องรีวิวก่อนคัดลอกลิงก์การ์ดให้แขก
ALTER TABLE cards ADD COLUMN owes_review TINYINT(1) NOT NULL DEFAULT 0;
-- trial = เขียนตอนใช้ฟรีช่วงทดลอง หน้าเว็บต้องบอกคนอ่านเสมอ
ALTER TABLE reviews ADD COLUMN trial TINYINT(1) NOT NULL DEFAULT 0;
