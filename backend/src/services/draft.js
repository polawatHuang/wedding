import { z } from 'zod';

/* ฉบับร่างถูกนำไปแสดงบนหน้าของแขก จึงรับเฉพาะรูปแบบที่รู้จัก
   รูปต้องเป็นของธีม (assets/…) หรือไฟล์ที่ลูกค้าอัปโหลดกับการ์ดใบนี้ (file:…) เท่านั้น */
const text = (n) => z.string().max(n);
const image = z.string().regex(/^(assets\/[a-z0-9-]+\.(webp|png)|file:[a-f0-9]{32}\.(jpg|png))$/);
/** ธีมที่เซิร์ฟเวอร์รับ ส่งให้หน้าเว็บรู้ด้วย หน้าเว็บรุ่นใหม่กว่าจะได้ไม่ให้เลือกธีมที่ยังบันทึกไม่ได้ */
export const SKINS = ['rose', 'lavender', 'blue', 'sage', 'lotus', 'night', 'sky', 'villa', 'palace', 'vine', 'coast', 'forest', 'fair', 'space', 'zoo', 'seal', 'gatsby', 'velvet', 'ivy', 'pearl', 'autumn', 'mocha', 'emerald', 'folk', 'meadow', 'olive', 'navy', 'locket', 'glass', 'gilt', 'euca', 'letter', 'mauve', 'terra', 'dusk', 'garden', 'toile', 'relief', 'arch', 'podere', 'jade', 'etch', 'vellum', 'candela', 'keepsake', 'satin', 'bordeaux', 'blush', 'crystal', 'lace', 'lily', 'aisle', 'cocoa'];
const section = z.enum(['gallery', 'count', 'place', 'plan', 'dress', 'menu', 'gift', 'rsvp']);
const words = z.record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]{0,30}$/), z.union([text(400), z.array(z.union([text(300), z.array(text(300)).max(2)])).max(12)]));

const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
// ตัวหนังสือที่ลูกค้าแต่งเอง: รหัสฟอนต์เป็นชื่อสั้นเท่านั้น หน้าเว็บเทียบกับรายชื่อของเราอีกชั้น ค่าแปลกปลอมจึงไปไม่ถึงหน้าแขก
const face = z.string().regex(/^[a-z][a-z0-9-]{1,30}$/); const percent = z.number().int().min(40).max(250);
const look = z.strictObject({ f: face.optional(), s: percent.optional(), c: hex.optional(), b: z.boolean().optional() });
const doll = (hair) => z.strictObject({ hair: z.enum(hair).optional(), tint: hex.optional(), skin: hex.optional(), cloth: hex.optional() }).optional();

// เพลงของเรา: up คือไฟล์ที่อัปโหลดกับการ์ดใบนี้ เก็บแค่ว่ามาจากที่ไหนและรหัสเพลง หน้าการ์ดประกอบที่อยู่เครื่องเล่นเอง ลิงก์แปลกปลอมจึงไปไม่ถึงหน้าแขก
const SONG = { up: /^[a-f0-9]{32}\.(mp3|m4a)$/, yt: /^[\w-]{11}$/, sc: /^[\w-]{1,80}\/(sets\/)?[\w-]{1,200}$/, sp: /^(track|album|playlist)\/[A-Za-z0-9]{22}$/ };
const song = { k: z.enum(['up', 'yt', 'sc', 'sp']), id: z.string().max(300) }; const fits = (s) => SONG[s.k].test(s.id);
export const songId = z.strictObject({ ...song, k: z.enum(['yt', 'sc', 'sp']) }).refine(fits);

export const draftSchema = z.strictObject({
  v: z.literal(1),
  skin: z.enum(SKINS).optional(),
  font: z.enum(['hand', 'classic', 'modern']).optional(),
  fonts: z.strictObject({ head: face.optional(), text: face.optional() }).optional(),
  size: z.strictObject({ head: percent.optional(), text: percent.optional() }).optional(),
  style: z.record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]{0,30}$/), look).refine((o) => Object.keys(o).length <= 80).optional(),
  date: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\+07:00$/).refine((s) => !Number.isNaN(Date.parse(s))).optional(),
  mapQuery: text(200).optional(),
  photos: z.array(image).min(1).max(12).optional(),
  // รูปที่ลูกค้าเปลี่ยนเฉพาะจุดบนการ์ด ชื่อช่องตรงกับ id ของรูปในหน้าการ์ด
  pics: z.record(z.string().regex(/^(lead|coda|walk|duo[12]|ph[12])$/), image).optional(),
  watchPhoto: image.optional(),
  venuePhoto: image.optional(),
  giftQr: image.optional(),
  song: z.strictObject({ ...song, title: text(150), by: text(100), at: z.number().int().min(0).max(36000).optional() }).refine(fits).optional(),
  plan: z.array(z.tuple([z.string().regex(/^\d\d:\d\d$/), z.string().max(600).regex(/^[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-]+$/)])).min(1).max(10).optional(),
  dress: z.array(hex).length(3).optional(),
  dolls: z.strictObject({ g: doll(['slick', 'side', 'messy', 'curly']), f: doll(['bun', 'long', 'pony', 'bob']) }).optional(),
  pair: z.enum(['art', 'photo']).optional(), // หน้าแรกเป็นภาพวาดหรือรูปของคู่ ไม่มีคือตุ๊กตา 3D
  ownDress: z.boolean().optional(),
  credit: z.boolean().optional(), // false = ไม่แสดงลิงก์ของเราท้ายการ์ด
  order: z.array(section).length(8).refine((a) => new Set(a).size === 8).optional(),
  hidden: z.array(section).max(8).optional(),
  text: z.strictObject({ th: words, en: words }),
});

/** อายุการ์ด: เปิดให้แขกดูได้ถึง 1 ปีหลังวันงาน */
export const expired = (draft, now = Date.now()) => { const d = Date.parse(draft.date ?? ''); return !Number.isNaN(d) && now > d + 365 * 864e5; };
