import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from './env.js';
import { pool, query } from './db.js';

/** รันไฟล์ใน migrations/ ที่ยังไม่เคยใช้ ตามลำดับชื่อ ห้ามแก้ไฟล์ที่ใช้ไปแล้ว */
export async function migrate(log = () => {}) {
  await query('CREATE TABLE IF NOT EXISTS migrations (name VARCHAR(100) NOT NULL PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const done = new Set((await query('SELECT name FROM migrations')).map((r) => r.name));
  const dir = path.join(env.root, 'migrations');
  for (const f of (await fs.readdir(dir)).filter((n) => n.endsWith('.sql')).sort()) {
    if (done.has(f)) continue;
    const conn = await pool.getConnection();
    try { for (const s of (await fs.readFile(path.join(dir, f), 'utf8')).split(/;\s*$/m).filter((x) => x.trim())) await conn.query(s); } finally { conn.release(); }
    await query('INSERT INTO migrations (name) VALUES (:f)', { f }); log(`applied ${f}`);
  }
  log('database is up to date');
}
