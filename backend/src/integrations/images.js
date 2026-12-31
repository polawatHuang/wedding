import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../env.js';
import { AppError } from '../errors.js';

const START = { jpg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] };
/** เก็บรูปลงโฟลเดอร์ใน uploads ดูชนิดจากเนื้อไฟล์จริง ไม่เชื่อชื่อหรือชนิดที่ส่งมา ชื่อไฟล์มาจากเนื้อไฟล์ รูปเดิมจึงไม่ถูกเก็บซ้ำ */
export async function keep(folder, buf, max) {
  const type = Buffer.isBuffer(buf) && Object.keys(START).find((k) => buf.subarray(0, START[k].length).equals(Buffer.from(START[k])));
  if (!type) throw new AppError(400, 'bad_image', 'ใช้ได้เฉพาะรูป JPG หรือ PNG');
  const dir = path.join(env.uploads, folder); const name = `${crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32)}.${type}`;
  await fs.mkdir(dir, { recursive: true }); const have = (await fs.readdir(dir)).filter((f) => /\.(jpg|png)$/.test(f));
  if (!have.includes(name)) { if (have.length >= max) throw new AppError(409, 'too_many_images', 'อัปโหลดรูปครบจำนวนแล้ว ใช้รูปที่มีอยู่แทน'); await fs.writeFile(path.join(dir, name), buf); }
  return name;
}
