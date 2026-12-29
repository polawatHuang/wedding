import { isOver, thaiDay, till } from './day.js';
/* ข้อมูลของหน้าขายและ SEO ที่ใช้ร่วมกันหลายหน้า */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = (process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '');
export const NAME = 'JQ Wedding สมุทรปราการ';
/** ช่องทางติดต่อที่เจ้าของร้านให้ประกาศบนเว็บ LINE OA และช่องทางที่ตั้งในหน้า /admin มาก่อนค่านี้ */
/** วันที่เริ่มใช้ข้อกำหนดและนโยบายฉบับปัจจุบัน แก้ทุกครั้งที่เนื้อหาสองหน้านั้นเปลี่ยน */
export const LEGAL = '28 ธันวาคม 2569';
export const OWNER = { name: 'พลวัต ฮวง', phone: '0957249324', email: 'polawathuang@gmail.com', line: '@jqwedding' };
export const tel = (n) => n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');

/** เพจที่เจ้าของร้านใส่ในหน้า /admin คืน [ชื่อ, ลิงก์] เฉพาะที่มีจริง */
export const socials = (s) => [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['x', 'X']].filter(([k]) => /^https:\/\//.test(s?.[k] ?? '')).map(([k, n]) => [n, s[k]]);
/** ข้อมูลร้านให้ Google จังหวัดเท่านั้น ร้านไม่มีหน้าร้านให้ลูกค้าเดินเข้า */
export const org = (s) => ({ '@type': ['Organization', 'LocalBusiness'], '@id': `${SITE}/#org`, name: NAME, alternateName: 'JQ Wedding', url: `${SITE}/`, logo: `${SITE}/brand/avatar.png`, image: `${SITE}/home.jpg`, email: OWNER.email, telephone: `+66${OWNER.phone.slice(1)}`, priceRange: s.free ? 'ฟรีช่วงทดลอง' : `${s.price} บาท`, address: { '@type': 'PostalAddress', addressRegion: 'สมุทรปราการ', addressCountry: 'TH' }, areaServed: { '@type': 'Country', name: 'ประเทศไทย' }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+66${OWNER.phone.slice(1)}`, email: OWNER.email, availableLanguage: 'th' }, sameAs: [lineUrl(s.line), ...(s.social || []).map(([, u]) => u)] });

/** ราคาและช่องทางติดต่อจากหน้า /admin จำไว้ 1 นาที และล้างทันทีเมื่อผู้ดูแลบันทึก (app/refresh) หน้าขายจึงเร็วแม้หลังบ้านเพิ่งตื่น */
export async function shop() {
  try {
    const r = await fetch(`${(process.env.API_URL || '').replace(/\/$/, '')}/api/config`, { next: { revalidate: 60, tags: ['shop'] }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`config ${r.status}`); const c = await r.json(); return { price: c.price, free: c.free && !isOver(c.free_until), until: (c.free && c.free_until) || '', contact: c.contact || `โทร ${tel(OWNER.phone)}`, line: c.line_oa || OWNER.line, seller: c.seller || '', chat: Boolean(c.chat), chatV: c.chat_v || 1, signin: Boolean(c.line), ask: Boolean(c.review_first), social: socials(c.social), news: Boolean(c.articles) };
  } catch (e) {
    // ตอน build หลังบ้านอาจยังไม่พร้อม แต่ตอนใช้งานจริงให้ล้มไปเลย Next จะเสิร์ฟหน้าเดิมที่ราคาถูกต้องต่อ
    if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV !== 'production') return { price: 999, free: false, contact: `โทร ${tel(OWNER.phone)}`, line: OWNER.line, seller: '', chat: false, signin: false, social: [] }; throw e;
  }
}

export const lineUrl = (id) => `https://line.me/R/ti/p/${encodeURIComponent(id)}`;

/* [คำถาม, คำตอบ, ปุ่มในแชต] ใช้ทั้งหน้าขาย ข้อมูลให้ Google และผู้ช่วยมุมขวาล่าง */
export const faq = ({ price, free, until, line, signin, ask }) => [
  ...(free ? [['ต้องจ่ายก่อนไหม ถึงจะลองทำได้', 'ไม่ต้อง ช่วงทดลอง ใช้ฟรีทุกอย่าง ใส่ชื่อ แก้การ์ด และสร้างลิงก์ส่งให้แขกได้เลย' + (ask ? ' ขอแค่รีวิวสั้น ๆ ก่อนรับลิงก์ กี่ดาวก็ได้' : ''), ['create', 'ทำการ์ดฟรี']]] : [['ต้องจ่ายก่อนไหม ถึงจะลองทำได้', 'ไม่ต้อง ใส่ชื่อแล้วแก้การ์ดได้ทุกจุดโดยไม่ต้องสมัครสมาชิก จ่ายตอนพร้อมสร้างลิงก์ส่งให้แขกเท่านั้น', ['create', 'ทำการ์ดฟรี']]]),
  ...(free ? [['ราคาเท่าไร มีค่าใช้จ่ายเพิ่มไหม', `ช่วงทดลอง${till(until)} ใช้ฟรีทุกธีมและทุกเกม ไม่มีค่าใช้จ่ายเพิ่ม ราคาปกติ ${price.toLocaleString('en-US')} บาทต่อหนึ่งงาน`, ['price', 'ดูสิ่งที่ได้ทั้งหมด']]] : [['ราคาเท่าไร มีค่าใช้จ่ายเพิ่มไหม', `${price.toLocaleString('en-US')} บาทต่อหนึ่งงาน จ่ายครั้งเดียว ใช้ได้ทุกธีมและทุกเกม ไม่มีรายเดือน และไม่คิดเงินตามจำนวนแขก`, ['price', 'ดูสิ่งที่ได้ทั้งหมด']]]),
  ['เกมงานแต่งมีอะไรบ้าง ต้องเตรียมอะไร', 'มีเกมคำถาม สุ่มชื่อแขก และบิงโก รวมมาให้แล้ว เตรียมจอหรือโปรเจกเตอร์ที่ต่อคอม และอินเทอร์เน็ตในงาน แขกใช้มือถือสแกนคิวอาร์บนจอ คุณกดคุมเกมจากมือถือ', ['games', 'เปิดห้องเกม']],
  ...(free ? [['จบช่วงทดลองแล้ว ต้องจ่ายเพิ่มไหม', (until ? `ช่วงทดลองหมดสิ้นวันที่ ${thaiDay(until)} ` : '') + 'การ์ดที่สร้างลิงก์ให้แขกไว้แล้วใช้ต่อได้ฟรีจนครบอายุ ใบที่ยังไม่ได้สร้างลิงก์จะใช้ราคาปกติ']] : [['ขอคืนเงินได้ไหม', `ได้เต็มจำนวน ถ้าแจ้งภายใน 7 วันหลังจ่ายและยังไม่ได้สร้างลิงก์ให้แขก ทักแอดมินทาง LINE${line ? ` ${line}` : ' ของร้าน'} แอดมินจะตรวจและโอนคืนให้`, ['refund', 'เงื่อนไขคืนเงิน']]]),
  ['เช็กอินแขกหน้างานด้วยคิวอาร์ทำอย่างไร', 'พิมพ์ป้ายคิวอาร์หรือเปิดจอต้อนรับจากหน้างานของฉัน แขกสแกนแล้วใส่ชื่อ ไม่ต้องโหลดแอป ชื่อเข้าเกมสุ่มผู้โชคดีให้เอง และคุณดาวน์โหลดรายชื่อแขกไปเปิดใน Excel ได้'],
  ['การ์ดแต่งงานออนไลน์คืออะไร ใช้แทนการ์ดกระดาษได้ไหม', 'คือการ์ดเชิญที่ส่งเป็นลิงก์ แขกเปิดบนมือถือแล้วเห็นซองคลี่ออก มีวันเวลา แผนที่ และปุ่มตอบรับในใบเดียว จะใช้แทนทั้งหมด หรือพิมพ์กระดาษให้ผู้ใหญ่แล้วส่งออนไลน์ให้แขกที่เหลือก็ได้'],
  ['ส่งการ์ดไปแล้ว ยังแก้ได้ไหม', 'แก้ได้ ทั้งข้อความ รูป เวลา และสถานที่ แขกที่เปิดลิงก์เดิมจะเห็นฉบับล่าสุด สิ่งเดียวที่เปลี่ยนไม่ได้คือชื่อลิงก์'],
  ...(signin ? [['เปลี่ยนมือถือหรืออยากแก้ต่อบนคอม ทำได้ไหม', 'ได้ เข้าด้วย LINE แล้วเก็บการ์ดไว้ในบัญชี เปิดเครื่องไหนก็เข้าด้วย LINE เดิม การ์ดจะรออยู่ใน “การ์ดของฉัน”']] : []),
  ['ทำไม่เป็น แต่งภาพไม่เก่ง จะทำได้ไหม', 'ได้ แตะข้อความหรือรูปบนการ์ดแล้วแก้ตรงนั้นเลย ธีมจัดวางไว้ให้แล้ว'],
  ['แขกต้องโหลดแอปหรือสมัครสมาชิกไหม', 'ไม่ต้อง แขกแตะลิงก์แล้วเปิดในเบราว์เซอร์ของมือถือ เกมวันงานก็เข้าจากลิงก์เดียวกัน'],
  ['มีภาษาอังกฤษไหม', 'มี แขกสลับไทยและอังกฤษได้จากปุ่มบนการ์ด คุณแก้ข้อความได้ทั้งสองภาษา'],
  ...(free ? [] : [['จ่ายเงินอย่างไร', 'สแกนคิวอาร์พร้อมเพย์แล้วส่งรูปสลิปในหน้าเดียวกัน เมื่อยืนยันยอดแล้ว ลิงก์การ์ดพร้อมส่งให้แขก']]),
  ['การ์ดเปิดดูได้นานแค่ไหน', 'ถึง 1 ปีหลังวันงาน'],
];
