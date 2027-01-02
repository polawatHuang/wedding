import { THEMES } from '../../../lib/themes.js';
import { cardPage, html, notice, origin } from '../../../lib/page.js';

export const dynamic = 'force-dynamic';
const CAPS = {
  th: ['รอยยิ้มที่ทำให้ใจเต้น', 'เต้นรำไปด้วยกัน', 'สบตากันทุกครั้ง ก็ยังเขิน', 'สัญญาใจของสองเรา', 'จับมือกันไปทุกเส้นทาง', 'วันที่รอคอย', 'ตลอดไป เริ่มจากวันนี้'],
  en: ['The smile that started it all', 'Dance with me', 'Still shy when our eyes meet', 'A promise between us', 'Hand in hand, everywhere', 'The day we waited for', 'Forever starts today'],
};
const clean = (s, d) => (s || '').trim().slice(0, 40) || d;

/** การ์ดตัวอย่างในหน้าขาย เป็นการ์ดจริงทั้งใบ แต่ไม่ส่งคำตอบขึ้นเซิร์ฟเวอร์ */
export async function GET(req, { params }) {
  const { theme } = await params; if (!['rose', 'lotus', 'night', 'sky', 'villa', 'palace', 'vine', 'coast', 'forest', 'fair', 'space', 'zoo', 'seal', 'gatsby', 'velvet', 'ivy', 'pearl', 'autumn', 'mocha', 'emerald', 'folk', 'meadow', 'olive', 'navy', 'locket', 'glass', 'gilt', 'euca', 'letter', 'mauve', 'terra', 'dusk', 'garden', 'toile', 'relief', 'arch', 'podere', 'jade', 'etch', 'vellum', 'candela', 'keepsake', 'satin', 'bordeaux', 'blush', 'crystal', 'lace', 'lily', 'aisle', 'cocoa', 'lavender', 'blue', 'sage'].includes(theme)) return notice('ไม่พบธีมนี้', 'กลับไปเลือกธีมที่หน้าแรก', 404);
  const q = new URL(req.url).searchParams; const [name1, name2] = [clean(q.get('a'), 'ภูมิ'), clean(q.get('b'), 'มะลิ')];
  // วันงานตัวอย่างเป็นวันเสาร์อีกราวสี่เดือนเสมอ นับถอยหลังจึงไม่หมดอายุ
  const at = new Date(Date.now() + 120 * 864e5); at.setUTCDate(at.getUTCDate() + (6 - at.getUTCDay())); at.setUTCHours(9, 0, 0, 0);
  const say = (l, t = at) => t.toLocaleDateString(l, { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'long', year: 'numeric' }); const by = new Date(at - 30 * 864e5);
  // ทุกข้อความที่มีวันที่ต้องตรงกัน ไม่งั้นแขกถูกขอให้ตอบรับหลังวันงาน
  const draft = { v: 1, skin: theme, date: at.toISOString(), text: {
    th: { name1, name2, date: say('th-TH'), joinNote: `แค่คุณมาก็เป็นของขวัญที่ดีที่สุด\nกรุณาตอบรับภายใน\n${say('th-TH', by)}`, seeYou: `แล้วพบกันนะ\n${say('th-TH')}`, giftAccount: `บัญชี ${name2}` },
    en: { name1, name2, date: say('en-GB'), joinNote: `Your presence is our gift.\nKindly reply by\n${say('en-GB', by)}`, seeYou: `See you on\n${say('en-GB')}`, giftAccount: `Account name: ${name2}` } } };
  // ธีมรูปถ่ายย้อมผ้าตามสีแนะนำทั้งส่วน ตัวอย่างจึงต้องใช้สีของธีมเอง ให้ตรงกับที่ลูกค้าได้ตอนสร้างจริง
  const tones = THEMES.find((t) => t.id === theme)?.dress;
  if (tones) { draft.dress = tones.map((c) => c[0]); tones.forEach((c, i) => { draft.text.th[`color${i + 1}`] = c[1]; draft.text.en[`color${i + 1}`] = c[2]; }); }
  // ทุกธีมใช้รูปตัวอย่างชุดเดียวกัน แต่เริ่มคนละรูป ดูหลายธีมต่อกันแล้วไม่ซ้ำ คำบรรยายตามรูปไปด้วย
  const turn = Math.max(0, THEMES.findIndex((t) => t.id === theme)) * 3 % 7, spin = (a) => [...a.slice(turn), ...a.slice(0, turn)];
  if (turn) { draft.photos = spin([8, 2, 3, 4, 5, 6, 9]).map((n) => `assets/photo-${n}.webp`); draft.text.th.photos = spin(CAPS.th); draft.text.en.photos = spin(CAPS.en); }
  const o = origin(req);
  return html(await cardPage({ card: { mode: 'demo', api: '', id: 'demo', draft, auto: q.has('open') && theme !== 'night' }, guest: true, demo: true, title: 'ตัวอย่างการ์ดแต่งงานออนไลน์', description: 'การ์ดตัวอย่าง', image: `${o}/studio/og/${theme}.jpg?v=7`, url: `${o}/demo/${theme}` }));
}
