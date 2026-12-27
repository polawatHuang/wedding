-- แชตช่วยขาย: นับจำนวนข้อความต่อวันเพื่อคุมค่าใช้จ่าย ไม่เก็บเนื้อหาที่คุย
CREATE TABLE chat_days (
  day DATE NOT NULL PRIMARY KEY,
  n INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- แอดมินโอนคืนเอง แล้วกดบันทึกที่นี่ การ์ดจะกลับไปเป็นยังไม่จ่าย
ALTER TABLE payments MODIFY COLUMN status ENUM('checking','review','paid','rejected','refunded') NOT NULL DEFAULT 'checking';
