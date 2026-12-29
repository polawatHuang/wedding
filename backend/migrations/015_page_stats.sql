-- สถิติรายหน้า: ยอดรวมต่อวันว่าเปิดหน้าไหน มาจากหน้าไหน และอยู่นานเท่าไร ไม่เก็บว่าใครเปิด
CREATE TABLE page_days (
  day DATE NOT NULL,
  page VARCHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  prev VARCHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '',
  views INT UNSIGNED NOT NULL DEFAULT 0,
  people INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (day, page, prev)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE page_stays (
  day DATE NOT NULL,
  page VARCHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  n INT UNSIGNED NOT NULL DEFAULT 0,
  secs BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (day, page)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
