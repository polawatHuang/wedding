import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../env.js';
import { AppError } from '../errors.js';

const SOUND = /\.(mp3|m4a)$/;
// ดูจากเนื้อไฟล์จริง ไม่เชื่อนามสกุล: MP3 ขึ้นต้นด้วย ID3 หรือหัวเฟรม Layer III ส่วน M4A มี ftyp ที่ไบต์ 4
const kind = (b) => (b.subarray(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe6) === 0xe2) ? 'mp3' : b.subarray(4, 8).toString('latin1') === 'ftyp' ? 'm4a' : null);
/** เก็บไฟล์เพลงของการ์ด ไฟล์ใหญ่จึงเหลือไว้แค่ 3 ไฟล์ล่าสุด (พอให้กดย้อนกลับได้) และไม่ลบไฟล์ที่การ์ดใช้อยู่ (using) */
export async function keepSong(folder, buf, using) {
  const type = Buffer.isBuffer(buf) && buf.length > 1000 && kind(buf); if (!type) throw new AppError(400, 'bad_song', 'ใช้ได้เฉพาะไฟล์เพลง MP3 หรือ M4A');
  const dir = path.join(env.uploads, folder); const name = `${crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32)}.${type}`;
  await fs.mkdir(dir, { recursive: true }); await fs.writeFile(path.join(dir, name), buf);
  const old = await Promise.all((await fs.readdir(dir)).filter((f) => SOUND.test(f) && f !== name && f !== using).map(async (f) => ({ f, t: (await fs.stat(path.join(dir, f))).mtimeMs })));
  await Promise.all(old.sort((a, b) => b.t - a.t).slice(2).map((o) => fs.rm(path.join(dir, o.f), { force: true })));
  return name;
}
