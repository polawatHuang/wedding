import { z } from 'zod';
import { AppError } from '../errors.js';
import { all } from './settings.js';
import { songId } from './draft.js';
import * as web from '../integrations/songs.js';
import * as repo from '../repositories/songs.js';

// โควตาของ Google เริ่มนับใหม่เที่ยงคืนเวลาแปซิฟิก นับวันแบบเดียวกันจะได้หมดและเริ่มพร้อมกัน
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
export const used = () => repo.count(today()).catch(() => 0); // ยังไม่ได้รัน migrate หน้าตั้งค่าต้องเปิดได้
const word = z.strictObject({ q: z.string().trim().min(2).max(100) });
/** full = ค้นต่อไม่ได้แล้ววันนี้ หน้าเว็บจะพาไปค้นใน YouTube เองแล้วกลับมาวางลิงก์ ลูกค้าไม่ติดอยู่ตรงนี้ */
export async function search(input) {
  const r = word.safeParse(input); if (!r.success) return { list: [] };
  const s = await all(); if (!s.yt_key || !s.yt_daily) return { list: [], full: true };
  const q = r.data.q.toLowerCase().replace(/\s+/g, ' '); const old = await repo.found(q); if (old) return { list: old };
  if (!await repo.take(today(), s.yt_daily)) return { list: [], full: true };
  const a = await web.search({ key: s.yt_key, q }); if (a.fail) { console.error('songs', a.fail); return { list: [], full: true }; }
  if (a.list.length) await repo.keep(q, a.list); return a;
}
const BAD = { locked: 'เจ้าของเพลงไม่ให้เล่นบนเว็บอื่น เลือกคลิปอื่นของเพลงนี้ หรืออัปโหลดไฟล์แทน', gone: 'ไม่พบเพลงจากลิงก์นี้ อาจถูกลบหรือตั้งเป็นส่วนตัว ลองลิงก์อื่น' };
export async function named(input) {
  const r = songId.safeParse(input); if (!r.success) throw new AppError(422, 'bad_song', 'ลิงก์นี้ใช้ไม่ได้ ใช้ลิงก์เพลงจาก YouTube, SoundCloud หรือ Spotify');
  const a = await web.named(r.data); if (BAD[a.fail]) throw new AppError(422, 'bad_song', BAD[a.fail]);
  return a.song ?? { ...r.data, title: '', by: '' }; // ถามชื่อไม่ได้ชั่วคราว ยังใส่เพลงได้
}
const SAY = { key: 'API key ไม่ถูกต้อง คัดลอกจาก Google Cloud ใหม่แล้วบันทึกอีกครั้ง', off: 'ยังไม่ได้เปิด YouTube Data API v3 ในโปรเจกต์นี้ เปิดใน Google Cloud แล้วรอ 5 นาที', limit: 'key นี้ถูกจำกัดการใช้ ตั้ง Application restrictions เป็น None หรือใส่ IP ของเซิร์ฟเวอร์ และอนุญาต YouTube Data API v3', quota: 'วันนี้ใช้โควตาฟรีของ Google ครบแล้ว ลองใหม่พรุ่งนี้บ่าย', offline: 'ติดต่อ Google ไม่ได้ ให้โฮสต์เปิดทางออกไปที่ www.googleapis.com' };
/** ปุ่มทดสอบในหน้า /admin บอกสาเหตุให้แก้ถูกจุด */
export async function check() {
  const s = await all(); if (!s.yt_key) throw new AppError(400, 'no_key', 'ใส่ API key แล้วบันทึกก่อน');
  await repo.count(today()).catch(() => { throw new AppError(500, 'no_table', 'ฐานข้อมูลยังไม่อัปเดต กด Run Node.js commands บน Plesk แล้วรัน db:migrate ก่อน'); });
  await repo.take(today(), 1e6); const a = await web.search({ key: s.yt_key, q: 'canon in d wedding' }); if (a.fail) throw new AppError(502, 'songs_fail', SAY[a.fail]);
  if (!a.list.length) throw new AppError(502, 'songs_fail', 'ต่อ YouTube ได้ แต่ไม่ได้รายชื่อกลับมา ลองใหม่อีกครั้ง'); return { name: a.list[0].title, n: a.list.length };
}
