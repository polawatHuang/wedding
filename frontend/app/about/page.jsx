import '../landing.css';
import '../pages.css';
import Script from 'next/script';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import Walk from '../../components/Walk.jsx';
import { api } from '../../lib/page.js';
import { NAME, OWNER, SITE, shop } from '../../lib/site.js';
import { A } from '../../lib/themes.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = meta(SITE, '/about', 'เกี่ยวกับเรา | JQ Wedding สมุทรปราการ การ์ดแต่งงานออนไลน์ 3D', 'เราทำการ์ดแต่งงานออนไลน์ 3D ให้คู่บ่าวสาวแต่งเองได้ทุกจุด พร้อมระบบตอบรับแขกและเกมในงาน อยู่ในลิงก์เดียว');
const STEPS = [
  [<><span>การ์ดเชิญ</span> <span>คือฉากแรกของงาน</span></>, 'เราคือ JQ Wedding สมุทรปราการ ทำการ์ดแต่งงานออนไลน์ที่แขกแตะเปิดแล้วเหมือนเดินเข้ามาในงาน'],
  ['คุณสองคนเป็นคนเล่าเรื่อง', 'แตะตรงไหนก็แก้ตรงนั้น ทั้งข้อความ รูป และชุดของตุ๊กตา ไม่ต้องออกแบบเป็น และไม่ต้องรอใครแก้ให้'],
  ['แขกทุกคนได้มีส่วนร่วม', 'ตอบรับ เขียนคำอวยพร แล้วเล่นเกมด้วยกันในวันงาน จากลิงก์เดียวที่ได้รับตั้งแต่วันแรก'],
];
const VOWS = [['รูปของคุณเป็นของคุณ', 'ใช้เพื่อแสดงการ์ดของคุณเท่านั้น ไม่นำไปโฆษณาถ้าคุณไม่ได้อนุญาต'], ['ราคาเดียว ไม่บวกเพิ่ม', 'ได้ทุกธีมและทุกเกม ไม่มีรายเดือน และไม่คิดตามจำนวนแขก'], ['ลองจนพอใจก่อน', 'ทำและแก้การ์ดได้ฟรีโดยไม่ต้องสมัครสมาชิก แล้วค่อยตัดสินใจส่งให้แขก']];

export default async function Page() {
  const { line, contact } = await shop();
  return (<div className="lp">
    <Ld data={{ '@context': 'https://schema.org', '@type': 'AboutPage', url: `${SITE}/about`, mainEntity: { '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME, url: `${SITE}/` } }} />
    <Bar at="/about" />
    <main><Walk steps={STEPS} />
      <section className="vows"><img src={`${A}cheers-roses.webp`} width="860" height="365" alt="" loading="lazy" /><h2>คำสัญญาของเรา</h2><ul>{VOWS.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}</ul><p className="sign">{OWNER.name}</p><p>JQ Wedding สมุทรปราการ</p></section>
      <section className="dusk"><h2>มาทำการ์ดของคุณกัน</h2><p>เลือกธีม ใส่ชื่อสองคน แล้วเปิดซองดูได้เลย</p><div className="acts"><a className="go big" href="/create">ทำการ์ดฟรี</a><a className="go big ghost" href="/contact">คุยกับเรา</a></div></section></main>
    <Foot line={line} contact={contact} /><Script src="/studio/track.js" data-api={api()} strategy="afterInteractive" /></div>);
}
