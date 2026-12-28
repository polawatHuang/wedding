CREATE TABLE checkins (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  card_id CHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  client_key CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  name VARCHAR(80) NOT NULL,
  guests TINYINT UNSIGNED NOT NULL DEFAULT 1,
  note VARCHAR(300) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_checkins_client (card_id, client_key),
  CONSTRAINT fk_checkins_card FOREIGN KEY (card_id) REFERENCES cards (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- sample = รีวิวตัวอย่าง หน้าเว็บขึ้นป้าย "ตัวอย่าง" เสมอ และหยุดแสดงเองเมื่อมีรีวิวจริง
CREATE TABLE reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  card_id CHAR(16) CHARACTER SET ascii COLLATE ascii_bin NULL,
  name VARCHAR(80) NOT NULL,
  skin VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'rose',
  rating TINYINT UNSIGNED NOT NULL,
  body VARCHAR(600) NOT NULL,
  status ENUM('wait','live','hidden') NOT NULL DEFAULT 'wait',
  sample TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reviews_card (card_id),
  KEY ix_reviews_live (status, sample, created_at),
  CONSTRAINT fk_reviews_card FOREIGN KEY (card_id) REFERENCES cards (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO reviews (name, skin, rating, body, status, sample) VALUES
  ('คู่ตัวอย่าง ธีมสวนกุหลาบ', 'rose', 5, 'ส่งลิงก์เข้ากลุ่มครอบครัวตอนเช้า ตกเย็นรู้แล้วว่ามากี่คน คุณป้าโทรมาถามว่ากดเปิดซองอีกรอบยังไง', 'live', 1),
  ('คู่ตัวอย่าง ธีมคืนดาวเต็มฟ้า', 'night', 5, 'แขกสแกนเช็กอินหน้างานแล้วชื่อเข้าเกมสุ่มเลย ไม่ต้องนั่งเขียนฉลาก ตอนชื่อปลิวขึ้นจอทั้งห้องเงียบลุ้นกันหมด', 'live', 1),
  ('คู่ตัวอย่าง ธีมสวนสัตว์ในฝัน', 'zoo', 5, 'แก้เวลางานสองรอบหลังส่งการ์ดไปแล้ว ไม่ต้องส่งใหม่ ทุกคนเปิดลิงก์เดิมก็เห็นเวลาล่าสุด', 'live', 1);
