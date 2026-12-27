-- รหัส 6 หลักจากแอปยืนยันตัวตน (ความลับเข้ารหัสก่อนเก็บ) totp_step กันรหัสเดิมถูกใช้ซ้ำ
ALTER TABLE admins ADD COLUMN totp VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL, ADD COLUMN totp_step BIGINT UNSIGNED NOT NULL DEFAULT 0;
-- นับการเดารหัสต่อชื่อผู้ใช้ ไม่ว่ามาจากกี่ IP เก็บทุกชื่อที่ลอง จึงดูไม่ออกว่าชื่อไหนมีจริง
CREATE TABLE login_guard (
  name VARCHAR(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL PRIMARY KEY,
  fails INT UNSIGNED NOT NULL DEFAULT 0,
  until_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY ix_guard_updated (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
