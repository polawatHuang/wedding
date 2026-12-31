import { AppError } from '../errors.js';
import { songId } from './draft.js';
import * as web from '../integrations/songs.js';

const BAD = { locked: 'เจ้าของเพลงไม่ให้เล่นบนเว็บอื่น เลือกเพลงอื่นหรืออัปโหลดไฟล์แทน', gone: 'ไม่พบเพลงจากลิงก์นี้ อาจถูกลบหรือตั้งเป็นส่วนตัว ลองลิงก์อื่น' };
export async function named(input) {
  const r = songId.safeParse(input); if (!r.success) throw new AppError(422, 'bad_song', 'ลิงก์นี้ใช้ไม่ได้ ใช้ลิงก์เพลงจาก SoundCloud หรือ Spotify');
  const a = await web.named(r.data); if (BAD[a.fail]) throw new AppError(422, 'bad_song', BAD[a.fail]);
  return a.song ?? { ...r.data, title: '', by: '' }; // ถามชื่อไม่ได้ชั่วคราว ยังใส่เพลงได้
}
