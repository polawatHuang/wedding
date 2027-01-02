import fs from 'node:fs/promises';
import path from 'node:path';
import HINTS from './hints.json' with { type: 'json' };
import FONTS from './fonts.json' with { type: 'json' };

/* ตัวการ์ดเป็น HTML/CSS/JS ล้วนใน public/studio เพื่อให้แขกเปิดได้เร็ว ไม่ต้องโหลด React
   Next.js ทำหน้าที่ประกอบหน้า: ใส่ข้อมูลการ์ด ชื่อคู่บ่าวสาว และภาพพรีวิวตอนแชร์ใน LINE */
const file = path.join(process.cwd(), 'public/studio/index.html');
let cache;
const template = async () => (process.env.NODE_ENV === 'production' ? (cache ??= await fs.readFile(file, 'utf8')) : fs.readFile(file, 'utf8'));

export const api = () => (process.env.API_URL || '').replace(/\/$/, '');
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// ข้อความของลูกค้าอยู่ในแท็ก script จึงต้องกันการปิดแท็กก่อนเวลา
const safeJson = (v) => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

export async function cardPage({ card, title, description, image, url, guest, demo }) {
  let h = await template();
  const head = [
    '<base href="/studio/">', '<link rel="icon" href="/icon.svg" type="image/svg+xml">', '<link rel="apple-touch-icon" href="/apple-icon.png">', `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(description)}">`,
    '<meta name="robots" content="noindex">', // การ์ดของลูกค้าและหน้าแก้ไม่ควรขึ้นในผลค้นหา ให้หน้าขายขึ้นแทน
    '<meta property="og:type" content="website">', `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:image" content="${esc(image)}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', `<meta property="og:url" content="${esc(url)}">`,
    '<meta name="twitter:card" content="summary_large_image">', `<script>window.CARD=${safeJson(card)}</script>`,
  ].join('\n');
  h = h.replace(/<title>.*?<\/title>\s*<meta name="claude:search"[^>]*>/s, () => head);
  // ผู้ช่วยอยู่เฉพาะหน้าทำการ์ด ไม่ขึ้นบนการ์ดของแขก
  if (!guest) h = h.replace('</body>', () => '<script src="chat.js" defer></script></body>');
  // ไฟล์ของธีมรุ่นใหม่แยกเป็นชุด แขกโหลดเฉพาะชุดที่มีธีมของการ์ดใบนั้น ส่วนหน้าทำการ์ดโหลดครบเพราะสลับธีมได้
  const skin = card.draft?.skin || 'rose';
  if (guest) { const neo = [...h.matchAll(/print(?:[5-9]|\d\d)\.css" data-pack="([^"]+)"/g)].some((m) => m[1].split(' ').includes(skin)); h = h.replace(/<(?:link|script)[^>]*data-pack="([^"]+)"[^>]*>(?:<\/script>)?\n?/g, (tag, ids) => (ids.split(' ').some((id) => (id === 'neo' ? neo : id === skin)) ? tag : '')); }
  if (guest) h = h.replace(/<link rel="stylesheet" href="edit\.css">\s*/, '').replace(/<script src="(track|cloud|edit)\.js"><\/script>\s*/g, '');
  /* บอกเบราว์เซอร์ตั้งแต่ต้นว่าซองและหน้าแรกของธีมนี้ใช้รูปไหน รูปจึงมาพร้อมโค้ด ไม่ต้องรอโค้ดทำงานก่อน
     ใส่รูปของตัวเองแล้วไม่ต้องโหลดรูปตัวอย่าง */
  if (guest) {
    const pre = (HINTS[skin] || []).filter((u) => !(card.draft?.photos?.some((s) => !/^assets\/photo-/.test(s)) && /\/(lead|coda|ph\d)\.webp/.test(u)) && !Object.keys(card.draft?.pics || {}).some((k) => u.includes(`/${k}.webp`)) && !((card.draft?.pair || card.draft?.dolls) && /couple/.test(u)));
    h = h.replace('</title>', () => `</title>\n${pre.map((u, i) => `<link rel="preload" as="image" href="/studio/${u}"${i ? '' : ' fetchpriority="high"'}>`).join('')}<script>window.PRE=${safeJson(pre)}</script>`);
  } else h = h.replace('</title>', () => `</title>\n<script>window.PRE=${safeJson(HINTS)}</script>`);
  // ฟอนต์ที่ลูกค้าเลือกเอง: หน้าแขกขอเฉพาะแบบที่การ์ดใบนี้ใช้ตั้งแต่หัวเอกสาร ตัวหนังสือจะได้ไม่กระพริบเปลี่ยน ส่วนหน้าทำการ์ดได้รายชื่อครบ
  const D = card.draft || {}; const used = new Set([D.fonts?.head, D.fonts?.text, ...Object.values(D.style || {}).map((s) => s?.f)]); const faces = FONTS.filter((f) => used.has(f.id));
  h = h.replace('</head>', () => `${faces.map((f) => `<link rel="stylesheet" data-face="${f.id}" href="https://fonts.googleapis.com/css2?family=${f.name.replaceAll(' ', '+')}:wght@${f.w.join(';')}&amp;display=swap">`).join('')}<script>window.FONTS=${safeJson(guest ? faces : FONTS)}</script></head>`);
  // ชื่อไฟล์มีเลขรุ่น เบราว์เซอร์จึงจำไว้ได้ยาว เปิดครั้งต่อไปไม่ต้องถามเซิร์ฟเวอร์ทีละไฟล์
  if (process.env.STUDIO_V) h = h.replace(/((?:href|src)=")([\w-]+\.(?:css|js))"/g, (_, k, f) => `${k}${f}?v=${process.env.STUDIO_V}"`);
  // ตัวอย่างอยู่ในกรอบโทรศัพท์ แถบเลื่อนของ Windows จะเบียดการ์ดจนเบี้ยว เลื่อนด้วยล้อเมาส์หรือนิ้วได้ตามเดิม
  if (demo) h = h.replace('</head>', () => '<style>html{scrollbar-width:none}html::-webkit-scrollbar{display:none}</style></head>');
  if (guest && !demo) {
    // ลูกค้าปิดลิงก์ของเราได้ที่ปุ่ม "จัดส่วน"
    const made = card.draft.credit === false ? '' : '<p class="made"><a href="/?from=card">สร้างการ์ดแบบนี้กับ JQ Wedding สมุทรปราการ</a></p>';
    // วันแต่ง (เวลาไทย) การ์ดใบเดิมกลายเป็นทางเข้าห้องเกม
    const day = (x) => new Date(x + 7 * 36e5).toISOString().slice(0, 10); const at = Date.parse(card.draft.date ?? '');
    const today = !Number.isNaN(at) && day(at) === day(Date.now());
    h = h.replace('</main>', () => `${made}</main>${today ? `<a class="play-now" href="/w/${esc(card.slug)}/play">วันนี้แล้ว เข้าห้องเกม</a>` : ''}`);
  }
  return h;
}

// edge = ให้ Vercel จำหน้าไว้กี่วินาที คนกด F5 รัว ๆ จะได้หน้าจากเครือข่ายหน้าบ้าน ไม่ถึงเซิร์ฟเวอร์ ส่วนเบราว์เซอร์ไม่จำ จึงเห็นของใหม่เสมอ
export const html = (body, status = 200, edge = 0) => new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...(edge && { 'Vercel-CDN-Cache-Control': `max-age=${edge}` }) } });
// แขกพิมพ์ลิงก์ผิดจะเห็นหน้านี้เป็นหน้าแรกของร้าน หน้าตาชุดเดียวกับ components/Lost.jsx
export const notice = (title, text, status) => html(`<!DOCTYPE html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><link rel="stylesheet" href="/lost.css"><main class="lost"><i></i><img src="/studio/assets/gift-front.webp" width="1040" height="750" alt=""><h1>${esc(title)}</h1><p>${esc(text)}</p><div>${status >= 500 ? '<a href="">ลองใหม่</a>' : ''}<a class="alt" href="/">ไปหน้าแรก</a></div></main></html>`, status);
export function origin(req) {
  const h = req.headers; return `${h.get('x-forwarded-proto')?.split(',')[0] || 'http'}://${h.get('x-forwarded-host') || h.get('host')}`;
}
