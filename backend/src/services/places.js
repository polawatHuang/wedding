import { z } from 'zod';
import { AppError } from '../errors.js';
import { all } from './settings.js';
import * as google from '../integrations/google-maps.js';
import * as repo from '../repositories/places.js';

const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
export const used = () => repo.count(today()).catch(() => 0); // ยังไม่ได้รัน migrate หน้าตั้งค่าต้องเปิดได้
const word = z.strictObject({ q: z.string().trim().min(2).max(100) }); const link = z.strictObject({ url: z.string().max(500) });
/** ค้นไม่ได้ด้วยเหตุใดก็ตาม ลูกค้าพิมพ์ชื่อเองต่อได้ จึงคืนรายการว่าง ไม่ขึ้น error ระหว่างพิมพ์ */
export async function suggest(input) {
  const r = word.safeParse(input); if (!r.success) return { list: [] };
  const s = await all(); if (!s.maps_key || !await repo.take(today(), s.maps_daily)) return { list: [] };
  const a = await google.suggest({ key: s.maps_key, q: r.data.q }); if (a.fail) { console.error('places', a.fail); return { list: [] }; } return a;
}
export async function open(input) {
  const r = link.safeParse(input); const url = r.success && await google.follow(r.data.url);
  if (!url) throw new AppError(422, 'bad_link', 'อ่านลิงก์นี้ไม่ได้ พิมพ์ชื่อเต็มของสถานที่แทนได้เลย'); return { url };
}
const SAY = { key: 'API key ไม่ถูกต้อง คัดลอกจาก Google Cloud ใหม่แล้วบันทึกอีกครั้ง', off: 'ยังไม่ได้เปิด Places API (New) ในโปรเจกต์นี้ เปิดใน Google Cloud แล้วรอ 5 นาที', money: 'โปรเจกต์นี้ยังไม่ผูกบัญชีเรียกเก็บเงิน ผูกใน Google Cloud แล้วลองใหม่', limit: 'key นี้ถูกจำกัดการใช้ ตั้ง Application restrictions เป็น None หรือใส่ IP ของเซิร์ฟเวอร์ และอนุญาต Places API (New)', busy: 'เรียกใช้ถี่เกินที่ Google อนุญาต รอสักครู่แล้วลองใหม่', offline: 'ติดต่อ Google ไม่ได้ ให้โฮสต์เปิดทางออกไปที่ places.googleapis.com' };
/** ปุ่มทดสอบในหน้า /admin บอกสาเหตุให้แก้ถูกจุด */
export async function check() {
  const s = await all(); if (!s.maps_key) throw new AppError(400, 'no_key', 'ใส่ API key แล้วบันทึกก่อน');
  await repo.count(today()).catch(() => { throw new AppError(500, 'no_table', 'ฐานข้อมูลยังไม่อัปเดต กด Run Node.js commands บน Plesk แล้วรัน db:migrate ก่อน'); });
  const a = await google.suggest({ key: s.maps_key, q: 'มหาวิทยาลัยหัวเฉียว' }); if (a.fail) throw new AppError(502, 'places_fail', SAY[a.fail]);
  if (!a.list.length) throw new AppError(502, 'places_fail', 'ต่อ Google ได้ แต่ไม่ได้รายชื่อกลับมา ลองใหม่อีกครั้ง'); return { name: a.list[0].name, n: a.list.length };
}
