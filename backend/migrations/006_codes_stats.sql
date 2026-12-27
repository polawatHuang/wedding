-- โค้ดส่วนลด: ส่วนลดและค่าคอมแก้ทีหลังไม่ได้ ลูกค้าที่ใส่โค้ดแล้วและพาร์ตเนอร์จึงได้ตามที่ตกลงกันไว้เสมอ
CREATE TABLE codes (
  code VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  partner VARCHAR(80) NOT NULL DEFAULT '',
  discount INT UNSIGNED NOT NULL,
  commission INT UNSIGNED NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE cards ADD COLUMN code VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NULL, ADD COLUMN source VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'direct', ADD KEY ix_cards_code (code);

ALTER TABLE payments ADD COLUMN code VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NULL, ADD COLUMN commission INT UNSIGNED NOT NULL DEFAULT 0, ADD COLUMN commission_paid_at DATETIME NULL, ADD KEY ix_payments_code (code);

-- สถิติหน้าขาย: เก็บเฉพาะยอดรวมต่อวัน ไม่เก็บว่าใครเข้า
CREATE TABLE visit_days (
  day DATE NOT NULL,
  step VARCHAR(10) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  source VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  n INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (day, step, source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
