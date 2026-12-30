-- จำนวนครั้งที่ค้นสถานที่จาก Google ต่อวัน ใช้คุมไม่ให้เกินโควตาที่ผู้ดูแลตั้ง
CREATE TABLE place_days (
  day DATE NOT NULL PRIMARY KEY,
  n INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
