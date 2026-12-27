-- เก็บชื่อผู้ดูแลไว้ในประวัติ ลบบัญชีไปแล้วก็ยังรู้ว่าใครทำ
ALTER TABLE audits ADD COLUMN actor VARCHAR(40) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL DEFAULT '' AFTER admin_id, MODIFY COLUMN target VARCHAR(255) NOT NULL DEFAULT '';

UPDATE audits a JOIN admins b ON b.id = a.admin_id SET a.actor = b.username;
