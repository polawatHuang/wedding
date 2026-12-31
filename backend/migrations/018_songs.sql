-- เพลงของเรา: จำนวนครั้งที่ค้นจาก YouTube ต่อวัน และคำค้นที่เคยถามแล้ว คู่อื่นค้นเพลงเดิมจึงไม่เสียโควตาซ้ำ
CREATE TABLE song_days (
  day DATE NOT NULL PRIMARY KEY,
  n INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE song_finds (
  q VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
  list JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_song_finds_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
